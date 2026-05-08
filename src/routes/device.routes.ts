import { Router } from "express";
import DeviceController from "../controller/device.controller";

const router = Router();

router.post("/device-register", DeviceController.registerDevice);
router.get("/devices", DeviceController.getAllDevices);
router.get("/device/:deviceId", DeviceController.getDeviceById);
router.patch("/device/:deviceId/status", DeviceController.updateDeviceStatus);
router.patch("/device/:deviceId/toggle-pin", DeviceController.remoteTogglePin);
router.patch("/device/:deviceId/assign-auditor", DeviceController.assignAuditor);
router.patch("/device/:deviceId/whitelist", DeviceController.updateWhitelist);
router.patch("/device/:deviceId/toggle-whitelist", DeviceController.toggleWhitelist);
router.delete("/device/:deviceId", DeviceController.deleteDevice);

export default router;
