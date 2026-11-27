const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AcademicCredentialRegistry", function () {
  let registry;
  let admin;
  let issuer2;
  let student1;
  let student2;
  let unauthorized;

  const sampleCredId = "CERT-2026-001";
  const sampleHash = ethers.keccak256(ethers.toUtf8Bytes("sample-pdf-bytes"));
  const modifiedHash = ethers.keccak256(ethers.toUtf8Bytes("tampered-pdf-bytes"));

  beforeEach(async function () {
    [admin, issuer2, student1, student2, unauthorized] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("AcademicCredentialRegistry");
    registry = await Factory.deploy();
    await registry.waitForDeployment();
  });

  it("1. Should deploy and set deployer as admin and authorized issuer", async function () {
    expect(await registry.admin()).to.equal(admin.address);
    expect(await registry.isAuthorizedIssuer(admin.address)).to.equal(true);
    expect(await registry.totalCredentials()).to.equal(0n);
  });

  it("2. Should allow admin to authorize a new issuer", async function () {
    await expect(registry.connect(admin).authorizeIssuer(issuer2.address))
      .to.emit(registry, "IssuerAuthorized");

    expect(await registry.isAuthorizedIssuer(issuer2.address)).to.equal(true);
  });

  it("3. Should reject issuer authorization by non-admin", async function () {
    await expect(
      registry.connect(unauthorized).authorizeIssuer(issuer2.address)
    ).to.be.revertedWith("Only administrator can perform this action");
  });

  it("4. Should allow authorized issuer to issue a credential", async function () {
    await expect(
      registry.connect(admin).issueCredential(sampleCredId, sampleHash, student1.address)
    ).to.emit(registry, "CredentialIssued");

    expect(await registry.totalCredentials()).to.equal(1n);

    const cred = await registry.getCredential(sampleCredId);
    expect(cred.id).to.equal(sampleCredId);
    expect(cred.documentHash).to.equal(sampleHash);
    expect(cred.studentWallet).to.equal(student1.address);
    expect(cred.issuerWallet).to.equal(admin.address);
    expect(cred.revoked).to.equal(false);
  });

  it("5. Should reject credential issuance from unauthorized wallet", async function () {
    await expect(
      registry.connect(unauthorized).issueCredential(sampleCredId, sampleHash, student1.address)
    ).to.be.revertedWith("Caller is not an authorized issuer");
  });

  it("6. Should reject duplicate credential IDs", async function () {
    await registry.connect(admin).issueCredential(sampleCredId, sampleHash, student1.address);

    await expect(
      registry.connect(admin).issueCredential(sampleCredId, sampleHash, student2.address)
    ).to.be.revertedWith("Credential ID already exists");
  });

  it("7. Should reject invalid student wallet address or empty credential ID", async function () {
    await expect(
      registry.connect(admin).issueCredential(sampleCredId, sampleHash, ethers.ZeroAddress)
    ).to.be.revertedWith("Invalid student wallet address");

    await expect(
      registry.connect(admin).issueCredential("", sampleHash, student1.address)
    ).to.be.revertedWith("Credential ID cannot be empty");
  });

  it("8. Should verify an authentic, unrevoked credential as valid", async function () {
    await registry.connect(admin).issueCredential(sampleCredId, sampleHash, student1.address);

    const result = await registry.verifyCredential(sampleCredId, sampleHash);
    expect(result.isValid).to.equal(true);
    expect(result.isRevoked).to.equal(false);
    expect(result.storedHash).to.equal(sampleHash);
    expect(result.studentWallet).to.equal(student1.address);
    expect(result.issuerWallet).to.equal(admin.address);
  });

  it("9. Should reject a modified PDF hash during verification", async function () {
    await registry.connect(admin).issueCredential(sampleCredId, sampleHash, student1.address);

    const result = await registry.verifyCredential(sampleCredId, modifiedHash);
    expect(result.isValid).to.equal(false);
    expect(result.isRevoked).to.equal(false);
    expect(result.storedHash).to.equal(sampleHash);
  });

  it("10. Should revert verification for nonexistent credentials", async function () {
    await expect(
      registry.verifyCredential("NON-EXISTENT-ID", sampleHash)
    ).to.be.revertedWith("Credential does not exist");
  });

  it("11. Should allow authorized issuer to revoke a credential and reflect revoked status", async function () {
    await registry.connect(admin).issueCredential(sampleCredId, sampleHash, student1.address);

    await expect(registry.connect(admin).revokeCredential(sampleCredId))
      .to.emit(registry, "CredentialRevoked");

    const cred = await registry.getCredential(sampleCredId);
    expect(cred.revoked).to.equal(true);

    const verifyResult = await registry.verifyCredential(sampleCredId, sampleHash);
    expect(verifyResult.isValid).to.equal(false);
    expect(verifyResult.isRevoked).to.equal(true);
  });

  it("12. Should reject revocation by unauthorized wallet and double revocation", async function () {
    await registry.connect(admin).issueCredential(sampleCredId, sampleHash, student1.address);

    await expect(
      registry.connect(unauthorized).revokeCredential(sampleCredId)
    ).to.be.revertedWith("Caller is not an authorized issuer");

    await registry.connect(admin).revokeCredential(sampleCredId);

    await expect(
      registry.connect(admin).revokeCredential(sampleCredId)
    ).to.be.revertedWith("Credential is already revoked");
  });

  it("13. Should return student credential IDs and all credential IDs", async function () {
    await registry.connect(admin).issueCredential("CERT-1", sampleHash, student1.address);
    await registry.connect(admin).issueCredential("CERT-2", modifiedHash, student1.address);

    const studentCreds = await registry.getStudentCredentials(student1.address);
    expect(studentCreds).to.deep.equal(["CERT-1", "CERT-2"]);

    const allCreds = await registry.getAllCredentialIds();
    expect(allCreds).to.deep.equal(["CERT-1", "CERT-2"]);
  });
});
