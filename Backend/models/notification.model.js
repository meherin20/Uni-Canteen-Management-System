import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order",
        required: true
    },
    deliveryPerson: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    status: {
        type: String,
        enum: ["pending", "accepted", "expired"],
        default: "pending"
    },
    acceptedAt: {
        type: Date,
        default: null
    }
}, { timestamps: true });

// Index for faster queries
notificationSchema.index({ deliveryPerson: 1, status: 1 });
notificationSchema.index({ order: 1 });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
