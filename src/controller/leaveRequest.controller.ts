import { NextFunction, Request, Response } from "express";
import asyncHandler from "../utils/asyncHandler";
import LeaveRequest from "../models/leaveRequest.model";
import ApiResponse from "../utils/ApiResponse";
import ErrorResponse from "../utils/errorResponse";

class LeaveRequestController {
    // Create a leave request (auditor)
    static createLeaveRequest = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
        const auditorId = req.auditor._id;
        const { leaveType, fromDate, toDate, reason } = req.body;

        if (!leaveType || !fromDate || !toDate || !reason) {
            return next(new ErrorResponse("All fields are required", 400));
        }

        const leaveRequest = await LeaveRequest.create({
            auditor: auditorId,
            leaveType,
            fromDate,
            toDate,
            reason
        });

        res.status(201).json(new ApiResponse(201, leaveRequest, "Leave request submitted successfully"));
    });

    // Get my leave requests (auditor)
    static getMyLeaveRequests = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
        const auditorId = req.auditor._id;
        const leaveRequests = await LeaveRequest.find({ auditor: auditorId }).sort({ createdAt: -1 });
        res.status(200).json(new ApiResponse(200, leaveRequests));
    });

    // Get all leave requests (admin)
    static getAllLeaveRequests = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
        const { status } = req.query;
        const filter: any = {};
        if (status) {
            filter.status = status;
        }
        const leaveRequests = await LeaveRequest.find(filter)
            .populate("auditor", "name email phone profile")
            .populate("reviewedBy", "name")
            .sort({ createdAt: -1 });
        res.status(200).json(new ApiResponse(200, leaveRequests));
    });

    // Update leave request status (admin - approve/reject)
    static updateLeaveStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
        const { leaveId } = req.params;
        const { status, adminRemarks } = req.body;

        if (!status || !['approved', 'rejected'].includes(status)) {
            return next(new ErrorResponse("Status must be 'approved' or 'rejected'", 400));
        }

        const leaveRequest = await LeaveRequest.findById(leaveId);
        if (!leaveRequest) {
            return next(new ErrorResponse("Leave request not found", 404));
        }

        leaveRequest.status = status;
        leaveRequest.adminRemarks = adminRemarks || "";
        leaveRequest.reviewedBy = req.auditor._id;
        leaveRequest.reviewedAt = new Date();
        await leaveRequest.save();

        res.status(200).json(new ApiResponse(200, leaveRequest, `Leave request ${status} successfully`));
    });

    // Get leave requests for a specific date (admin)
    static getLeavesByDate = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
        const date = req.query.date as string;
        if (!date) {
            return next(new ErrorResponse("Date is required", 400));
        }
        // Find approved leaves where the date falls between fromDate and toDate
        const leaveRequests = await LeaveRequest.find({
            status: "approved",
            fromDate: { $lte: date },
            toDate: { $gte: date }
        })
            .populate("auditor", "name email phone profile")
            .sort({ createdAt: -1 });
        res.status(200).json(new ApiResponse(200, leaveRequests));
    });

    // Delete a leave request (auditor - only pending ones)
    static deleteLeaveRequest = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
        const { leaveId } = req.params;
        const auditorId = req.auditor._id;

        const leaveRequest = await LeaveRequest.findOne({ _id: leaveId, auditor: auditorId, status: "pending" });
        if (!leaveRequest) {
            return next(new ErrorResponse("Leave request not found or cannot be deleted", 404));
        }

        await LeaveRequest.findByIdAndDelete(leaveId);
        res.status(200).json(new ApiResponse(200, {}, "Leave request deleted successfully"));
    });
}

export default LeaveRequestController;
