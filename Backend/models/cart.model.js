import mongoose from "mongoose";

const cartSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },
    shop: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Shop",
        default: null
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
    }
}, { timestamps: true });

const Cart = mongoose.model('Cart', cartSchema);
export default Cart;
