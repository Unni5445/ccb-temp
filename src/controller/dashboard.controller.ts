import Audit from "../models/audit.model";
import Auditor from "../models/auditor.model";
import Route from "../models/routes.model";
import Shop from "../models/shop.model";
import ApiResponse from "../utils/ApiResponse";
import asyncHandler from "../utils/asyncHandler";
import { Request, Response, NextFunction } from "express";

class DashBoardController {
  // Helper function to get the start and end of the day
  static getDayRange(date: Date) {
    const startOfDay = new Date(date.setHours(0, 0, 0, 0));
    const endOfDay = new Date(date.setHours(23, 59, 59, 999));
    return { startOfDay, endOfDay };
  }

  static getAdminDashboard = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const today = new Date();
      const { startOfDay, endOfDay } = DashBoardController.getDayRange(today);

      const auditorsCount = await Auditor.countDocuments();
      const shopsCount = await Shop.countDocuments();
      const routesCount = await Route.countDocuments();
      const audits = await Audit.find({
        auditDate: { $gte: startOfDay, $lte: endOfDay },
      });

      const pendingAudit = audits.filter((audit) => audit.status === "pending").length;
      const inProgressAudits = audits.filter(
        (audit) => audit.status === "in progress"
      ).length;
      const completedAudits = audits.filter(
        (audit) => audit.status === "completed"
      ).length;

      const response = {
        auditorsCount,
        shopsCount,
        totalAudits: audits.length,
        pendingAudit,
        inProgressAudits,
        completedAudits,
        routesCount,
      };

      res.status(200).json(new ApiResponse(200, response));
    }
  );

  static getAuditorDashboard = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;
      const today = new Date();
      const { startOfDay, endOfDay } = DashBoardController.getDayRange(today);

      const audits = await Audit.find({
        auditor: id,
        auditDate: { $gte: startOfDay, $lte: endOfDay },
      });

      const pendingAudit = audits.filter((audit) => audit.status === "pending").length;
      const inProgressAudits = audits.filter(
        (audit) => audit.status === "in progress"
      ).length;
      const completedAudits = audits.filter(
        (audit) => audit.status === "completed"
      ).length;

      const response = {
        totalAudits: audits.length,
        pendingAudit,
        inProgressAudits,
        completedAudits,
      };

      res.status(200).json(new ApiResponse(200, response));
    }
  );
  static getExpiryAlerts = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const today = new Date();

      // FSSAI: 1 month from now
      const oneMonthLater = new Date(today);
      oneMonthLater.setMonth(oneMonthLater.getMonth() + 1);

      // Commercial: 3 months from now
      const threeMonthsLater = new Date(today);
      threeMonthsLater.setMonth(threeMonthsLater.getMonth() + 3);

      const todayStr = today.toISOString().split("T")[0];
      const oneMonthStr = oneMonthLater.toISOString().split("T")[0];
      const threeMonthsStr = threeMonthsLater.toISOString().split("T")[0];

      // FSSAI expiring within 1 month
      const fssaiAlerts = await Shop.find({
        fssiRenewalDate: { $lte: oneMonthStr, $gte: todayStr, $exists: true, $ne: null, $nin: [""] },
      });

      // FSSAI already expired
      const fssaiExpired = await Shop.find({
        fssiRenewalDate: { $lt: todayStr, $exists: true, $ne: null, $nin: [""] },
      });

      // Commercial agreement expiring within 3 months
      const commercialAlerts = await Shop.find({
        renewalDate: { $lte: threeMonthsStr, $gte: todayStr, $exists: true, $ne: null, $nin: [""] },
      });

      // Commercial already expired
      const commercialExpired = await Shop.find({
        renewalDate: { $lt: todayStr, $exists: true, $ne: null, $nin: [""] },
      });

      const response = {
        fssaiAlerts: [...fssaiExpired, ...fssaiAlerts],
        commercialAlerts: [...commercialExpired, ...commercialAlerts],
      };

      res.status(200).json(new ApiResponse(200, response));
    }
  );
}

export default DashBoardController;
