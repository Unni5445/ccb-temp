import express from "express";
import LeaveRequestController from "../controller/leaveRequest.controller";
import { protect, isAdmin } from "../middleware/authProtect";

const router = express.Router();

// Auditor routes
router.post("/leave-request", protect, LeaveRequestController.createLeaveRequest);
router.get("/leave-requests/my", protect, LeaveRequestController.getMyLeaveRequests);
router.delete("/leave-request/:leaveId", protect, LeaveRequestController.deleteLeaveRequest);

// Admin routes
router.get("/leave-requests/all", protect, isAdmin, LeaveRequestController.getAllLeaveRequests);
router.get("/leave-requests/by-date", protect, isAdmin, LeaveRequestController.getLeavesByDate);
router.patch("/leave-request/:leaveId/status", protect, isAdmin, LeaveRequestController.updateLeaveStatus);

export default router;
