import { NextFunction, Request, Response } from "express";
import asyncHandler from "../utils/asyncHandler";
import Attendance from "../models/attendance.model";
import ApiResponse from "../utils/ApiResponse";
import ErrorResponse from "../utils/errorResponse";
import { uploadFileToAzure } from "../utils/uploadFile";
import dayjs from "dayjs";

class AttendanceController {
    // Check-in with selfie
    static checkIn = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
        const auditorId = req.auditor._id;
        const today = dayjs().format("YYYY-MM-DD");

        // Check if already checked in today
        const existing = await Attendance.findOne({ auditor: auditorId, date: today });
        if (existing) {
            return next(new ErrorResponse("You have already checked in today", 400));
        }

        let selfieUrl = "";
        if (req.file) {
            selfieUrl = await uploadFileToAzure(req.file.buffer, req.file.originalname);
        } else {
            return next(new ErrorResponse("Selfie is required for check-in", 400));
        }

        const { latitude, longitude, address } = req.body;

        const attendance = await Attendance.create({
            auditor: auditorId,
            date: today,
            checkIn: {
                time: new Date(),
                selfieUrl,
                location: {
                    latitude: latitude ? parseFloat(latitude) : 0,
                    longitude: longitude ? parseFloat(longitude) : 0,
                    address: address || ""
                }
            },
            status: "checked-in"
        });

        res.status(201).json(new ApiResponse(201, attendance, "Checked in successfully"));
    });

    // Check-out with selfie
    static checkOut = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
        const auditorId = req.auditor._id;
        const today = dayjs().format("YYYY-MM-DD");

        const attendance = await Attendance.findOne({ auditor: auditorId, date: today });
        if (!attendance) {
            return next(new ErrorResponse("You have not checked in today", 400));
        }
        if (attendance.status === "checked-out") {
            return next(new ErrorResponse("You have already checked out today", 400));
        }

        let selfieUrl = "";
        if (req.file) {
            selfieUrl = await uploadFileToAzure(req.file.buffer, req.file.originalname);
        } else {
            return next(new ErrorResponse("Selfie is required for check-out", 400));
        }

        const { latitude, longitude, address } = req.body;
        const checkOutTime = new Date();
        const checkInTime = attendance.checkIn?.time;
        let totalHours = 0;
        if (checkInTime) {
            totalHours = parseFloat(((checkOutTime.getTime() - new Date(checkInTime).getTime()) / (1000 * 60 * 60)).toFixed(2));
        }

        attendance.checkOut = {
            time: checkOutTime,
            selfieUrl,
            location: {
                latitude: latitude ? parseFloat(latitude) : 0,
                longitude: longitude ? parseFloat(longitude) : 0,
                address: address || ""
            }
        };
        attendance.status = "checked-out";
        attendance.totalHours = totalHours;
        await attendance.save();

        res.status(200).json(new ApiResponse(200, attendance, "Checked out successfully"));
    });

    // Get today's attendance status for the logged-in auditor
    static getTodayStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
        const auditorId = req.auditor._id;
        const today = dayjs().format("YYYY-MM-DD");

        const attendance = await Attendance.findOne({ auditor: auditorId, date: today });
        res.status(200).json(new ApiResponse(200, attendance || null));
    });

    // Get attendance history for the logged-in auditor
    static getMyAttendance = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
        const auditorId = req.auditor._id;
        const { month, year } = req.query;

        const filter: any = { auditor: auditorId };
        if (month && year) {
            const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
            const endDate = `${year}-${String(month).padStart(2, '0')}-31`;
            filter.date = { $gte: startDate, $lte: endDate };
        }

        const attendance = await Attendance.find(filter).sort({ date: -1 });
        res.status(200).json(new ApiResponse(200, attendance));
    });

    // Admin: Get all attendance records
    static getAllAttendance = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
        const { date } = req.query;
        const filter: any = {};
        if (date) {
            filter.date = date;
        } else {
            filter.date = dayjs().format("YYYY-MM-DD");
        }

        const attendance = await Attendance.find(filter).populate("auditor", "name email phone profile").sort({ createdAt: -1 });
        res.status(200).json(new ApiResponse(200, attendance));
    });
    // Admin: Get monthly attendance for all auditors (grid view)
    static getMonthlyAttendance = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
        const { month, year } = req.query;
        const m = month ? String(month).padStart(2, '0') : String(dayjs().month() + 1).padStart(2, '0');
        const y = year || String(dayjs().year());

        const startDate = `${y}-${m}-01`;
        const endDate = `${y}-${m}-31`;

        const attendance = await Attendance.find({
            date: { $gte: startDate, $lte: endDate }
        }).populate("auditor", "name email phone profile role").sort({ date: 1 });

        // Group by auditor
        const grouped: any = {};
        attendance.forEach((record: any) => {
            const auditorId = record.auditor?._id?.toString();
            if (!auditorId) return;
            if (!grouped[auditorId]) {
                grouped[auditorId] = {
                    auditor: record.auditor,
                    records: {}
                };
            }
            const day = parseInt(record.date.split("-")[2], 10);
            grouped[auditorId].records[day] = {
                status: record.status,
                checkIn: record.checkIn,
                checkOut: record.checkOut,
                totalHours: record.totalHours
            };
        });

        res.status(200).json(new ApiResponse(200, Object.values(grouped)));
    });
}

export default AttendanceController;
