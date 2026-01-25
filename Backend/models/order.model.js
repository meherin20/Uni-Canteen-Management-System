import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    shop: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Shop",
        required: true
    },
    items: [{
        item: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Item",
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        },
        price: {
            type: Number,
            required: true
        }
    }],
    beverage: {
        name: {
            type: String,
            enum: ["Water", "Coke", "Sprite", null],
            default: null
        },
        quantity: {
            type: Number,
            default: 0,
            min: 0
        },
        price: {
            type: Number,
            default: 0
        }
    },
    deliveryLocation: {
        name: {
            type: String,
            required: true
        },
        address: {
            type: String,
            required: true
        },
        mobileNumber: {
            type: String,
            required: true
        },
        roomNumber: {
            type: String,
            required: true
        },
        floor: {
            type: Number,
            required: true,
            min: 1,
            max: 9
        }
    },
    subtotal: {
        type: Number,
        required: true
    },
    deliveryCharge: {
        type: Number,
        required: true
    },
    total: {
        type: Number,
        required: true
    },
    paymentMethod: {
        type: String,
        enum: ["bKash", "Nagad", "Cash on Delivery"],
        required: true
    },
    status: {
        type: String,
        enum: ["pending", "assigned", "on_the_way", "delivered", "payment_confirmed", "cancelled"],
        default: "pending"
    },
    deliveryPerson: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },
    assignedAt: {
        type: Date,
        default: null
    },
    onTheWayAt: {
        type: Date,
        default: null
    },
    deliveredAt: {
        type: Date,
        default: null
    },
    paymentConfirmedAt: {
        type: Date,
        default: null
    },
    broadcastedAt: {
        type: Date,
        default: null
    }
}, { timestamps: true });

const Order = mongoose.model('Order', orderSchema);
export default Order;
