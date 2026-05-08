import mongoose from "mongoose";
import dotenv from "dotenv";
import Device from "./src/models/device.model";

dotenv.config();

const checkDevices = async () => {
    try {
        await mongoose.connect(process.env.MONGO_DB);
        console.log("Connected to DB");
        const devices = await Device.find();
        console.log("Devices in DB:", JSON.stringify(devices, null, 2));
        process.exit(0);
    } catch (error) {
        console.error("Error:", error);
        process.exit(1);
    }
};

checkDevices();
