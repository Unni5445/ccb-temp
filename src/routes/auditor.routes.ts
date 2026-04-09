import express from "express";
import AuditorController from "../controller/auditor.controller";
import upload from "../middleware/upload";

const router = express.Router();

const files = [
  {name:"drivingLicenseFile"},
  {name:"documentFile"}
]

router.route("/auditor-create").post(upload.fields(files),AuditorController.createAuditor);
router.route("/auditors").get(AuditorController.getAllAuditors);
router.route("/auditor/:id/profile").patch(upload.single('profileFile'),AuditorController.profileUpdate);
router
  .route("/auditor/:auditorId")
  .get(AuditorController.getAuditorById)
  .put(upload.fields(files),AuditorController.updateAuditorById)
  .delete(AuditorController.deleteAuditorById);

export default router;
