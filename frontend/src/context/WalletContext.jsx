import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { ethers } from "ethers";
import {
  HARDHAT_CHAIN_ID,
  HARDHAT_CHAIN_ID_HEX,
  HARDHAT_RPC_URL,
  checkIssuerStatus,
} from "../services/blockchainService";
import { useToast } from "./ToastContext";

const WalletContext = createContext(null);

export function WalletProvider({ children }) {
  const { showToast } = useToast();
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [signer, setSigner] = useState(null);
  const [provider, setProvider] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [hasMetaMask, setHasMetaMask] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAuthorizedIssuer, setIsAuthorizedIssuer] = useState(false);

  const isCorrectNetwork = chainId === HARDHAT_CHAIN_ID;

  const refreshRole = useCallback(async (addr) => {
    if (!addr) {
      setIsAdmin(false);
      setIsAuthorizedIssuer(false);
      return;
    }
    const status = await checkIssuerStatus(addr);
    setIsAdmin(status.isAdmin);
    setIsAuthorizedIssuer(status.isAuthorized);
  }, []);

  const syncWalletState = useCallback(async () => {
    if (!window.ethereum) {
      setHasMetaMask(false);
      return;
    }
    setHasMetaMask(true);
    try {
      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await browserProvider.listAccounts();
      const network = await browserProvider.getNetwork();
      setChainId(Number(network.chainId));
      setProvider(browserProvider);

      if (accounts.length > 0) {
        const activeSigner = await browserProvider.getSigner();
        const address = await activeSigner.getAddress();
        setAccount(address);
        setSigner(activeSigner);
        await refreshRole(address);
      } else {
        setAccount(null);
        setSigner(null);
        await refreshRole(null);
      }
    } catch (err) {
      console.error("Wallet sync error:", err);
    }
  }, [refreshRole]);

  useEffect(() => {
    syncWalletState();
    if (!window.ethereum) return;

    const handleAccountsChanged = () => syncWalletState();
    const handleChainChanged = () => syncWalletState();

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, [syncWalletState]);

  const connectWallet = async () => {
    if (!window.ethereum) {
      showToast(
        "MetaMask is not installed. Please install the MetaMask browser extension.",
        "danger",
        "MetaMask Required"
      );
      return null;
    }
    setIsConnecting(true);
    try {
      await window.ethereum.request({ method: "eth_requestAccounts" });
      await syncWalletState();
      showToast("MetaMask wallet connected successfully.", "success", "Connected");
    } catch (err) {
      showToast(
        err.message || "Failed to connect MetaMask wallet.",
        "danger",
        "Connection Rejected"
      );
    } finally {
      setIsConnecting(false);
    }
  };

  const switchToHardhatNetwork = async () => {
    if (!window.ethereum) return;
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: HARDHAT_CHAIN_ID_HEX }],
      });
      await syncWalletState();
      showToast("Switched to Hardhat Local Network (31337).", "success", "Network Switched");
    } catch (switchError) {
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: HARDHAT_CHAIN_ID_HEX,
                chainName: "Hardhat Localhost (31337)",
                rpcUrls: [HARDHAT_RPC_URL],
                nativeCurrency: {
                  name: "Hardhat ETH",
                  symbol: "ETH",
                  decimals: 18,
                },
              },
            ],
          });
          await syncWalletState();
          showToast("Added and switched to Hardhat Local Network.", "success", "Network Added");
        } catch (addError) {
          showToast(
            addError.message || "Could not add Hardhat network.",
            "danger",
            "Network Error"
          );
        }
      } else {
        showToast(
          switchError.message || "Could not switch network.",
          "danger",
          "Network Error"
        );
      }
    }
  };

  return (
    <WalletContext.Provider
      value={{
        account,
        chainId,
        signer,
        provider,
        isConnecting,
        hasMetaMask,
        isCorrectNetwork,
        isAdmin,
        isAuthorizedIssuer,
        connectWallet,
        switchToHardhatNetwork,
        refreshRole: () => refreshRole(account),
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
}
