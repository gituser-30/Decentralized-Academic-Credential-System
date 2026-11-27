const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploadMiddleware");
const credentialController = require("../controllers/credentialController");

router.post("/upload", upload.single("pdf"), credentialController.uploadAndHashPdf);
router.post("/hash", upload.single("pdf"), credentialController.hashPdfOnly);
router.post("/", credentialController.saveCredentialMetadata);
router.get("/", credentialController.getAllCredentials);
router.get("/student/:wallet", credentialController.getCredentialsByStudent);
router.get("/:id", credentialController.getCredentialById);
router.get("/:id/pdf", credentialController.downloadPdf);
router.patch("/:id/revoke", credentialController.recordRevocation);

module.exports = router;
