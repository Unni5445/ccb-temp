import mongoose from "mongoose";

const deviceSchema = new mongoose.Schema(
  {
    deviceId: {
      type: String,
      required: true,
      unique: true,
    },
    model: String,
    brand: String,
    manufacturer: String,
    osVersion: String,
    apiLevel: Number,
    serial: String,
    status: {
      type: String,
      enum: ["online", "offline"],
      default: "online",
    },
    batteryLevel: Number,
    isCharging: Boolean,
    isDeviceOwner: Boolean,
    isAdminActive: Boolean,
    isPinned: {
      type: Boolean,
      default: false,
    },
    lastSeen: {
      type: Date,
      default: Date.now,
    },
    fcmToken: String,
    assignedAuditor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Auditor",
    },
    installedApps: [{
      name: String,
      packageName: String,
      isWhitelisted: {
        type: Boolean,
        default: false
      }
    }],
  },
  { timestamps: true }
);

const Device = mongoose.model("Device", deviceSchema);

export default Device;
