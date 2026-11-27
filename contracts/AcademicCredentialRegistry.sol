// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title AcademicCredentialRegistry
 * @author Academic Credential System
 * @notice Manages the issuance, verification, and revocation of tamper-resistant
 *         academic credential records on the Ethereum blockchain.
 * @dev Only SHA-256 document hashes and non-sensitive identifiers are stored on-chain.
 *      Personal details and PDF files are kept off-chain for privacy and gas efficiency.
 */
contract AcademicCredentialRegistry {
    /// @notice Address of the university administrator who deployed the contract
    address public admin;

    /// @notice Total number of credentials issued on this registry
    uint256 public totalCredentials;

    /// @notice Structure representing an on-chain academic credential record
    struct Credential {
        string credentialId;
        bytes32 documentHash;
        address studentWallet;
        address issuerWallet;
        uint256 issuedAt;
        bool revoked;
    }

    /// @notice Mapping from wallet address to whether it is an authorized issuer
    mapping(address => bool) public authorizedIssuers;

    /// @notice Mapping from unique credential ID to its on-chain Credential record
    mapping(string => Credential) private credentials;

    /// @notice Mapping from student wallet address to list of their credential IDs
    mapping(address => string[]) private studentCredentials;

    /// @notice List of all issued credential IDs for enumeration
    string[] private allCredentialIds;

    /// @notice Emitted when the administrator authorizes a new issuer wallet
    event IssuerAuthorized(address indexed issuer, address indexed authorizedBy, uint256 timestamp);

    /// @notice Emitted when a new academic credential is issued
    event CredentialIssued(
        string indexed credentialIdHash,
        string credentialId,
        bytes32 documentHash,
        address indexed studentWallet,
        address indexed issuerWallet,
        uint256 issuedAt
    );

    /// @notice Emitted when an existing credential is revoked
    event CredentialRevoked(
        string indexed credentialIdHash,
        string credentialId,
        address indexed revokedBy,
        uint256 revokedAt
    );

    /// @notice Restricts function access to the university administrator
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only administrator can perform this action");
        _;
    }

    /// @notice Restricts function access to authorized issuers (including admin)
    modifier onlyAuthorizedIssuer() {
        require(authorizedIssuers[msg.sender], "Caller is not an authorized issuer");
        _;
    }

    /**
     * @notice Initializes the contract, setting the deployer as admin and first authorized issuer.
     */
    constructor() {
        admin = msg.sender;
        authorizedIssuers[msg.sender] = true;
        emit IssuerAuthorized(msg.sender, msg.sender, block.timestamp);
    }

    /**
     * @notice Authorizes a new university/issuer wallet address to issue and revoke credentials.
     * @param issuer The Ethereum wallet address to authorize.
     */
    function authorizeIssuer(address issuer) external onlyAdmin {
        require(issuer != address(0), "Invalid issuer wallet address");
        require(!authorizedIssuers[issuer], "Issuer is already authorized");

        authorizedIssuers[issuer] = true;
        emit IssuerAuthorized(issuer, msg.sender, block.timestamp);
    }

    /**
     * @notice Checks whether a given wallet address is an authorized issuer.
     * @param issuer The wallet address to check.
     * @return True if authorized, false otherwise.
     */
    function isAuthorizedIssuer(address issuer) external view returns (bool) {
        return authorizedIssuers[issuer];
    }

    /**
     * @notice Issues a new academic credential by recording its SHA-256 hash on Ethereum.
     * @param credentialId Unique identifier for the certificate (e.g., "CERT-2026-001").
     * @param documentHash 32-byte SHA-256 hash of the original certificate PDF.
     * @param studentWallet Ethereum wallet address of the student receiving the credential.
     */
    function issueCredential(
        string calldata credentialId,
        bytes32 documentHash,
        address studentWallet
    ) external onlyAuthorizedIssuer {
        require(bytes(credentialId).length > 0, "Credential ID cannot be empty");
        require(documentHash != bytes32(0), "Document hash cannot be zero");
        require(studentWallet != address(0), "Invalid student wallet address");
        require(credentials[credentialId].issuedAt == 0, "Credential ID already exists");

        credentials[credentialId] = Credential({
            credentialId: credentialId,
            documentHash: documentHash,
            studentWallet: studentWallet,
            issuerWallet: msg.sender,
            issuedAt: block.timestamp,
            revoked: false
        });

        studentCredentials[studentWallet].push(credentialId);
        allCredentialIds.push(credentialId);
        totalCredentials += 1;

        emit CredentialIssued(
            credentialId,
            credentialId,
            documentHash,
            studentWallet,
            msg.sender,
            block.timestamp
        );
    }

    /**
     * @notice Retrieves the full on-chain record for a given credential ID.
     * @param credentialId The unique identifier of the credential to fetch.
     * @return id The credential ID.
     * @return documentHash The SHA-256 hash stored on-chain.
     * @return studentWallet The student's wallet address.
     * @return issuerWallet The issuer's wallet address.
     * @return issuedAt The Unix timestamp when the credential was issued.
     * @return revoked Whether the credential has been revoked.
     */
    function getCredential(string calldata credentialId)
        external
        view
        returns (
            string memory id,
            bytes32 documentHash,
            address studentWallet,
            address issuerWallet,
            uint256 issuedAt,
            bool revoked
        )
    {
        Credential memory cred = credentials[credentialId];
        require(cred.issuedAt != 0, "Credential does not exist");

        return (
            cred.credentialId,
            cred.documentHash,
            cred.studentWallet,
            cred.issuerWallet,
            cred.issuedAt,
            cred.revoked
        );
    }

    /**
     * @notice Verifies a credential by comparing an uploaded PDF's SHA-256 hash
     *         against the on-chain hash and checking its revocation status.
     * @param credentialId The unique identifier of the credential.
     * @param documentHash The 32-byte SHA-256 hash computed from the submitted PDF.
     * @return isValid True if the hash matches AND the credential is not revoked.
     * @return isRevoked True if the credential has been revoked.
     * @return storedHash The original SHA-256 hash stored on Ethereum.
     * @return studentWallet The student's wallet address.
     * @return issuerWallet The issuer's wallet address.
     * @return issuedAt The issuance timestamp.
     */
    function verifyCredential(string calldata credentialId, bytes32 documentHash)
        external
        view
        returns (
            bool isValid,
            bool isRevoked,
            bytes32 storedHash,
            address studentWallet,
            address issuerWallet,
            uint256 issuedAt
        )
    {
        Credential memory cred = credentials[credentialId];
        require(cred.issuedAt != 0, "Credential does not exist");

        bool hashMatches = (cred.documentHash == documentHash);
        bool valid = hashMatches && !cred.revoked;

        return (
            valid,
            cred.revoked,
            cred.documentHash,
            cred.studentWallet,
            cred.issuerWallet,
            cred.issuedAt
        );
    }

    /**
     * @notice Revokes an existing credential so it no longer passes verification.
     * @param credentialId The unique identifier of the credential to revoke.
     */
    function revokeCredential(string calldata credentialId) external onlyAuthorizedIssuer {
        Credential storage cred = credentials[credentialId];
        require(cred.issuedAt != 0, "Credential does not exist");
        require(!cred.revoked, "Credential is already revoked");

        cred.revoked = true;

        emit CredentialRevoked(credentialId, credentialId, msg.sender, block.timestamp);
    }

    /**
     * @notice Returns all credential IDs issued to a specific student wallet.
     * @param studentWallet The student's Ethereum address.
     * @return Array of credential IDs belonging to the student.
     */
    function getStudentCredentials(address studentWallet) external view returns (string[] memory) {
        return studentCredentials[studentWallet];
    }

    /**
     * @notice Returns all credential IDs issued on the registry.
     * @return Array of all credential IDs.
     */
    function getAllCredentialIds() external view returns (string[] memory) {
        return allCredentialIds;
    }
}
