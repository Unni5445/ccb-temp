import { NextFunction, Request, Response } from "express";
import asyncHandler from "../utils/asyncHandler";
import Device from "../models/device.model";
import ApiResponse from "../utils/ApiResponse";
import ErrorResponse from "../utils/errorResponse";

class DeviceController {
  static registerDevice = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { deviceId } = req.body;
      if (!deviceId) {
        return next(new ErrorResponse("Device ID is required", 400));
      }

      let device = await Device.findOne({ deviceId });

      if (device) {
        device = await Device.findOneAndUpdate(
          { deviceId },
          {
            ...req.body,
            lastSeen: new Date(),
            status: "online"
          },
          { new: true, runValidators: true }
        );
      } else {
        device = await Device.create({
          ...req.body,
          status: "online",
          lastSeen: new Date(),
        });
      }

      res
        .status(200)
        .json(new ApiResponse(200, device, "Device registered successfully"));
    }
  );

  static getAllDevices = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      // Mark devices as offline if they haven't checked in for 10 minutes
      const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

      await Device.updateMany(
        { lastSeen: { $lt: tenMinutesAgo }, status: "online" },
        { status: "offline" }
      );

      const devices = await Device.find()
        .populate("assignedAuditor", "name email phone")
        .sort({ lastSeen: -1 });

      res.status(200).json(new ApiResponse(200, devices));
    }
  );

  static getDeviceById = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { deviceId } = req.params;
      const device = await Device.findOne({ deviceId });

      if (!device) {
        return next(new ErrorResponse("Device not found", 404));
      }

      res.status(200).json(new ApiResponse(200, device));
    }
  );

  static updateDeviceStatus = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { deviceId } = req.params;
      const { status, batteryLevel, isCharging, installedApps } = req.body;

      const device = await Device.findOne({ deviceId });

      if (!device) {
        return next(new ErrorResponse("Device not found", 404));
      }

      device.batteryLevel = batteryLevel || device.batteryLevel;
      device.isCharging = isCharging !== undefined ? isCharging : device.isCharging;

      if (installedApps) {
        // Map new apps and preserve isWhitelisted status from previous records
        const existingAppsMap = new Map(device.installedApps.map(app => [app.packageName, app.isWhitelisted]));

        device.installedApps = installedApps.map((app: any) => ({
          ...app,
          isWhitelisted: existingAppsMap.has(app.packageName) ? existingAppsMap.get(app.packageName) : false
        })) as any;
      }

      device.lastSeen = new Date();
      device.status = "online";
      await device.save();

      // Compute allowed packages list for the device
      const allowedPackages = device.installedApps
        .filter(app => app.isWhitelisted)
        .map(app => app.packageName);

      res.status(200).json(new ApiResponse(200, {
        message: "Status updated",
        isPinned: device.isPinned,
        whitelist: allowedPackages
      }));
    }
  );

  static remoteTogglePin = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { deviceId } = req.params;
      const { isPinned } = req.body;

      const device = await Device.findOneAndUpdate(
        { deviceId },
        { isPinned },
        { new: true }
      );

      if (!device) {
        return next(new ErrorResponse("Device not found", 404));
      }

      res.status(200).json(new ApiResponse(200, device, `Device ${isPinned ? 'pinned' : 'unpinned'} successfully`));
    }
  );

  static assignAuditor = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { deviceId } = req.params;
      const { auditorId } = req.body;

      const device = await Device.findOneAndUpdate(
        { deviceId },
        { assignedAuditor: auditorId || null },
        { new: true }
      ).populate("assignedAuditor", "name email phone");

      if (!device) {
        return next(new ErrorResponse("Device not found", 404));
      }

      res.status(200).json(new ApiResponse(200, device, "Auditor assigned successfully"));
    }
  );

  static updateWhitelist = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { deviceId } = req.params;
      const { whitelist } = req.body; // Array of packageNames to be whitelisted

      const device = await Device.findOne({ deviceId });

      if (!device) {
        return next(new ErrorResponse("Device not found", 404));
      }

      // Update isWhitelisted flag for all installed apps based on the new list
      device.installedApps.forEach((app: any) => {
        app.isWhitelisted = whitelist.includes(app.packageName);
      });

      await device.save();

      res.status(200).json(new ApiResponse(200, device, "Whitelist updated successfully"));
    }
  );

  static toggleWhitelist = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { deviceId } = req.params;
      const { isActive } = req.body;

      const device = await Device.findOneAndUpdate(
        { deviceId },
        { isWhitelistActive: isActive },
        { new: true }
      );

      if (!device) {
        return next(new ErrorResponse("Device not found", 404));
      }

      res.status(200).json(new ApiResponse(200, device, `Whitelist ${isActive ? 'enabled' : 'disabled'} successfully`));
    }
  );

  static deleteDevice = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { deviceId } = req.params;
      const device = await Device.findOneAndDelete({ deviceId });

      if (!device) {
        return next(new ErrorResponse("Device not found", 404));
      }

      res.status(200).json(new ApiResponse(200, {}, "Device removed"));
    }
  );
}

export default DeviceController;
