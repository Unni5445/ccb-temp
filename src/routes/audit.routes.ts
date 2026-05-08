import express from "express";
import AuditController from "../controller/audit.controller";
import upload from "../middleware/upload";
import { protect } from "../middleware/authProtect";

const router = express.Router();

export const insideShopImages = [
  { name: 'teaCounterImages'},
  { name: 'diningImages',},
  { name: 'handWashImages',  },
  { name: 'juiceBarImages', },
  { name: 'snackCounterImages',  },
  { name: 'dustbinImages', },
  { name: 'liveSnackDisplayImages', },
  { name: 'hotCounterImages',  },
  { name: 'normalCounterImages', },
  { name: 'frontViewImages',  },
  { name: 'iceCreamCounterImages',  },
]

const insideKitchen =  [
  { name: 'snackMakingImages'},
  { name: 'milkFreezerImages'},
  { name: 'grinderImages'},
  { name: 'sinkImages'},
  { name: 'workTableImages'},
  { name: 'kitchenFloorImages'},
  { name: 'exhaustFanImages'},
  { name: 'kitchenLightImages'},
]

const outsideKitchen =  [
  { name: 'shopBoardImages'},
  { name: 'lollipopStandAreaImages'},
]

const wallBranding =  [
  { name: 'menuBrandImages'},
  { name: 'mapImages'},
  { name: 'bunzoSectionImages'},
  { name: 'bakshanamSectionImages'},
  { name: 'pillarBrandingImages'},
]
router.route("/assign-audits").post(AuditController.assignAudits);
// router.route("/audit-auditor").post(protect,AuditController.assignAuditByAuditor);
router.route("/audit-auditor/:routeId").post(protect,AuditController.assignAuditByAuditor);
router.route("/audit-route/:routeId").post(protect,AuditController.assignRAuditByAuditor);
router.route("/audits")
  .post(AuditController.getAuditData)
  .get(AuditController.getAuditAllData);
router.route("/audits/filter").post(AuditController.filterAudits);
router.route("/audit/:id").get(AuditController.getAuditById);
router.route("/audit/auditor/:id").post(AuditController.getAuditByAuditor);
router.route("/audit/:id/lastAudits").post(AuditController.getLastFiveAuditDateByShop);
router
  .route("/audit/:id/teaAudit")
  .post(upload.array('captureImages'),AuditController.teaAudit)
  .get(AuditController.getTeaAudit);
router
  .route("/audit/:id/coffeeAudit")
  .post(upload.array('captureImages'),AuditController.createCoffeeAudit)
  .get(AuditController.getCoffieAuditData);
router
  .route("/audit/:id/liveSnacksAudit")
  .post(upload.array('captureImages'),AuditController.createAuditLiveSnacks)
  .get(AuditController.getLiveSnacksAudit);
router
  .route("/audit/:id/snacksAudit")
  .post(upload.array('captureImages'),AuditController.createBackeryAudit)
  .get(AuditController.getBackeryAudit);
router
  .route("/audit/:id/insideShopAudit")
  .post(upload.fields(insideShopImages),AuditController.createInsideShopAudit)
  .get(AuditController.getInsideShopAudit);
router
  .route("/audit/:id/insideKitchenAudit")
  .post(upload.fields(insideKitchen),AuditController.createInsideKitchenAudit)
  .get(AuditController.getInsideKitchenAudit);
router
  .route("/audit/:id/outsideKitchenAudit")
  .post(upload.fields(outsideKitchen),AuditController.createOutsideKitchenAudit)
  .get(AuditController.getOutsideKitchenAudit);
router
  .route("/audit/:id/wallBrandingAudit")
  .post(upload.fields(wallBranding),AuditController.createWallBrandingAudit)
  .get(AuditController.getWallBrandingAudit);
router
  .route("/audit/:id/employeeAudit")
  .post(AuditController.createEmployeeAudit)
  .get(AuditController.getEmployeeAuditData);
router
  .route("/audit/:id/paintingAudit")
  .post(upload.array('captureImages'),AuditController.createPainting)
  .get(AuditController.getPaintingAudit);
router
  .route("/audit/:id/stockAudit")
  .post(upload.array('captureImages'),AuditController.createStackAudit)
  .get(AuditController.getStackAudit);
router
  .route("/audit/:id/uniformAudit")
  .post(AuditController.createUniformAudit)
  .get(AuditController.getUniformAudit);
router
  .route("/audit/:id/audio")
  .post(upload.single('audioFile'),AuditController.createAudio)
  .get(AuditController.getAudioRecord);
router
  .route("/audit/:id/signature")
  .post(upload.single('signatureFile'),AuditController.createSignature)
  .get(AuditController.getSignature);

router
  .route("/audit/:auditId")
  .delete(AuditController.deleteAudit);

router.route("/audit/:auditId/check-in").post(protect,AuditController.checkIn);
router.route("/audit/:auditId/check-out").post(protect,AuditController.checkOut);

export default router;
