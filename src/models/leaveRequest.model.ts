import mongoose, { Types } from 'mongoose';

const leaveRequestSchema = new mongoose.Schema({
    auditor: {
        type: Types.ObjectId,
        ref: "Auditor",
        required: true
    },
    leaveType: {
        type: String,
        enum: ['sick', 'casual', 'personal', 'emergency'],
        required: true
    },
    fromDate: {
        type: String,
        required: true
    },
    toDate: {
        type: String,
        required: true
    },
    reason: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    adminRemarks: {
        type: String,
        default: ''
    },
    reviewedBy: {
        type: Types.ObjectId,
        ref: "Auditor"
    },
    reviewedAt: {
        type: Date
    }
}, {
    timestamps: true
});

const LeaveRequest = mongoose.model('LeaveRequest', leaveRequestSchema);

export default LeaveRequest;
