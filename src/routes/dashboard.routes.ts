import express from "express";
import DashBoardController from "../controller/dashboard.controller";

const router = express.Router();
router.route('/dashboard/admin').get(DashBoardController.getAdminDashboard)
router.route('/dashboard/expiry-alerts').get(DashBoardController.getExpiryAlerts)
router.route('/dashboard/auditor/:id').get(DashBoardController.getAuditorDashboard)

export default router;