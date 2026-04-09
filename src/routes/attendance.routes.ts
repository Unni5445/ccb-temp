import express from "express";
import AttendanceController from "../controller/attendance.controller";
import upload from "../middleware/upload";
import { protect, isAdmin } from "../middleware/authProtect";

const router = express.Router();

// Auditor routes
router.post("/attendance/check-in", protect, upload.single("selfie"), AttendanceController.checkIn);
router.post("/attendance/check-out", protect, upload.single("selfie"), AttendanceController.checkOut);
router.get("/attendance/today", protect, AttendanceController.getTodayStatus);
router.get("/attendance/my", protect, AttendanceController.getMyAttendance);

// Admin routes
router.get("/attendance/all", protect, isAdmin, AttendanceController.getAllAttendance);
router.get("/attendance/monthly", protect, isAdmin, AttendanceController.getMonthlyAttendance);

export default router;
