import mongoose, { Types } from 'mongoose';

const attendanceSchema = new mongoose.Schema({
    auditor: {
        type: Types.ObjectId,
        ref: "Auditor",
        required: true
    },
    date: {
        type: String,
        required: true
    },
    checkIn: {
        time: { type: Date },
        selfieUrl: { type: String },
        location: {
            latitude: { type: Number },
            longitude: { type: Number },
            address: { type: String }
        }
    },
    checkOut: {
        time: { type: Date },
        selfieUrl: { type: String },
        location: {
            latitude: { type: Number },
            longitude: { type: Number },
            address: { type: String }
        }
    },
    status: {
        type: String,
        enum: ['checked-in', 'checked-out', 'absent'],
        default: 'checked-in'
    },
    totalHours: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

const Attendance = mongoose.model('Attendance', attendanceSchema);

export default Attendance;
