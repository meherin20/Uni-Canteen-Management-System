import Order from "../models/order.model.js";
import Cart from "../models/cart.model.js";
import User from "../models/user.model.js";
import Shop from "../models/shop.model.js";
import Item from "../models/item.model.js";
import Notification from "../models/notification.model.js";
import mongoose from "mongoose";
import { calculateDeliveryCharge } from "../utils/deliveryCharge.js";

// Place order from cart
export const placeOrder = async (req, res) => {
    try {
        const { deliveryLocation, paymentMethod, items: directItems, shopName, beverage: directBeverage } = req.body;

        if (!deliveryLocation || !paymentMethod) {
            return res.status(400).json({ 
                message: "Delivery location and payment method are required" 
            });
        }

        const { name, address, mobileNumber, roomNumber, floor } = deliveryLocation;

        if (!name || !address || !mobileNumber || !roomNumber || !floor) {
            return res.status(400).json({ 
                message: "All delivery location fields (name, address, phone number, room number, and floor) are required" 
            });
        }

        if (floor < 1 || floor > 9) {
            return res.status(400).json({ 
                message: "Floor must be between 1 and 9" 
            });
        }

        let orderItems = [];
        let shopId = null;
        let beverage = { name: null, price: 0 };
        let subtotal = 0;

        // If direct items are provided (from localStorage), use them
        if (directItems && directItems.length > 0 && shopName) {
            // Find or create shop by name
            let shop = await Shop.findOne({ name: shopName });
            if (!shop) {
                // Create default owner if it doesn't exist
                let defaultOwner = await User.findOne({ email: "owner@uiu.edu" });
                if (!defaultOwner) {
                    const bcrypt = (await import("bcryptjs")).default;
                    defaultOwner = await User.create({
                        fullName: "Default Owner",
                        email: "owner@uiu.edu",
                        password: await bcrypt.hash("password123", 10),
                        mobileNumber: "01700000000",
                        role: "owner"
                    });
                }
                
                // Create the shop
                shop = await Shop.create({
                    name: shopName,
                    image: "https://via.placeholder.com/400x300?text=" + encodeURIComponent(shopName),
                    owner: defaultOwner._id,
                    city: "UIU Campus",
                    state: "Dhaka",
                    address: "Ground Floor, UIU Food Court",
                    items: []
                });
            }
            shopId = shop._id;

            // Try to find items in database by name, or use provided item data
            for (const directItem of directItems) {
                const itemData = directItem.item || directItem;
                const itemName = itemData.name || itemData;
                const itemPrice = directItem.price || itemData.price || 0;
                const quantity = directItem.quantity || 1;

                // Try to find item in database
                let dbItem = await Item.findOne({ 
                    name: { $regex: new RegExp(`^${itemName}$`, 'i') },
                    shop: shopId 
                });

                if (dbItem) {
                    // Use database item
                    orderItems.push({
                        item: dbItem._id,
                        quantity: quantity,
                        price: itemPrice
                    });
                } else {
                    // Item not in database, create a temporary item
                    const tempItem = await Item.create({
                        name: itemName,
                        image: itemData.image || "https://via.placeholder.com/300x200",
                        shop: shopId,
                        category: itemData.category || "Fast Food",
                        foodType: itemData.foodType || "Veg",
                        price: itemPrice
                    });
                    orderItems.push({
                        item: tempItem._id,
                        quantity: quantity,
                        price: itemPrice
                    });
                }
                subtotal += itemPrice * quantity;
            }

            // Handle beverage
            if (directBeverage && directBeverage.name && directBeverage.quantity > 0) {
                beverage = {
                    name: directBeverage.name,
                    quantity: directBeverage.quantity || 1,
                    price: directBeverage.price || 0
                };
                subtotal += beverage.price;
            } else {
                beverage = { name: null, quantity: 0, price: 0 };
            }
        } else {
            // Get user's cart (normal flow)
            const cart = await Cart.findOne({ user: req.userId }).populate("items.item");
            
            if (!cart || cart.items.length === 0) {
                return res.status(400).json({ message: "Cart is empty" });
            }

            if (!cart.shop) {
                return res.status(400).json({ message: "No shop selected" });
            }

            shopId = cart.shop._id;
            orderItems = cart.items.map(cartItem => ({
                item: cartItem.item._id,
                quantity: cartItem.quantity,
                price: cartItem.price
            }));
            beverage = cart.beverage || { name: null, quantity: 0, price: 0 };
            
            subtotal = cart.items.reduce((sum, cartItem) => {
                return sum + (cartItem.price * cartItem.quantity);
            }, 0) + (beverage.price || 0);
        }

        if (orderItems.length === 0) {
            return res.status(400).json({ message: "No items to order" });
        }

        // Calculate delivery charge
        const deliveryCharge = calculateDeliveryCharge(floor);
        const total = subtotal + deliveryCharge;

        // Create order
        const order = await Order.create({
            user: req.userId,
            shop: shopId,
            items: orderItems,
            beverage: beverage,
            deliveryLocation: {
                name,
                address,
                mobileNumber,
                roomNumber,
                floor
            },
            subtotal,
            deliveryCharge,
            total,
            paymentMethod,
            status: "pending"
        });

        // Clear cart if it exists
        const cart = await Cart.findOne({ user: req.userId });
        if (cart) {
            cart.items = [];
            cart.shop = null;
            cart.beverage = { name: null, quantity: 0, price: 0 };
            await cart.save();
        }

        // Populate order details
        await order.populate("user");
        await order.populate("shop");
        await order.populate({
            path: "items.item",
            model: "Item"
        });

        return res.status(201).json(order);
    } catch (error) {
        console.error("Place order error:", error);
        return res.status(500).json(`Place order failed: ${error.message || error}`);
    }
};

// Get user's orders
export const getUserOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.userId })
            .populate("shop")
            .populate({
                path: "items.item",
                model: "Item"
            })
            .populate("deliveryPerson")
            .sort({ createdAt: -1 });

        return res.status(200).json(orders);
    } catch (error) {
        return res.status(500).json(`Get user orders failed: ${error}`);
    }
};

// Get owner's orders - returns all orders for any owner account
export const getOwnerOrders = async (req, res) => {
    try {
        // Check if user is an owner
        const user = await User.findById(req.userId);
        if (!user || user.role !== "owner") {
            return res.status(403).json({ message: "Access denied. Owner role required." });
        }

        // Return ALL orders - any owner can see all orders
        // This ensures orders placed by users appear in owner accounts
        const orders = await Order.find({})
            .populate("user")
            .populate("shop")
            .populate({
                path: "items.item",
                model: "Item"
            })
            .populate("deliveryPerson")
            .sort({ createdAt: -1 });

        // For each order, get notification data to see who accepted and when
        const ordersWithNotifications = await Promise.all(
            orders.map(async (order) => {
                const orderObj = order.toObject();
                
                // Get accepted notification for this order (if any)
                const acceptedNotification = await Notification.findOne({
                    order: order._id,
                    status: "accepted"
                }).populate("deliveryPerson", "fullName email");

                if (acceptedNotification) {
                    orderObj.acceptedNotification = {
                        deliveryPerson: acceptedNotification.deliveryPerson,
                        acceptedAt: acceptedNotification.acceptedAt,
                        createdAt: acceptedNotification.createdAt
                    };
                }

                // Count total notifications sent for this order
                const totalNotifications = await Notification.countDocuments({
                    order: order._id
                });
                orderObj.totalNotificationsSent = totalNotifications;

                return orderObj;
            })
        );

        return res.status(200).json(ordersWithNotifications);
    } catch (error) {
        return res.status(500).json(`Get owner orders failed: ${error}`);
    }
};

// Get delivery person's orders and notifications
export const getDeliveryPersonOrders = async (req, res) => {
    try {
        // Get assigned orders
        const assignedOrders = await Order.find({ deliveryPerson: req.userId })
            .populate("user")
            .populate("shop")
            .populate({
                path: "items.item",
                model: "Item"
            })
            .sort({ createdAt: -1 });

        // Get pending notifications (orders available to accept)
        const pendingNotifications = await Notification.find({
            deliveryPerson: req.userId,
            status: "pending"
        })
        .populate({
            path: "order",
            populate: [
                { path: "user" },
                { path: "shop" },
                {
                    path: "items.item",
                    model: "Item"
                }
            ]
        })
        .sort({ createdAt: -1 });

        // Filter out notifications where order is already assigned
        const validNotifications = pendingNotifications.filter(notif => 
            notif.order && 
            notif.order.status === "pending" && 
            !notif.order.deliveryPerson
        );

        return res.status(200).json({
            assignedOrders,
            notifications: validNotifications.map(notif => ({
                _id: notif._id,
                order: notif.order,
                createdAt: notif.createdAt
            }))
        });
    } catch (error) {
        return res.status(500).json(`Get delivery person orders failed: ${error}`);
    }
};

// Assign order to delivery person (Owner only) - kept for backward compatibility
export const assignDeliveryPerson = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { deliveryPersonId } = req.body;

        if (!deliveryPersonId) {
            return res.status(400).json({ message: "Delivery person ID is required" });
        }

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        // Verify delivery person exists and has correct role
        const deliveryPerson = await User.findById(deliveryPersonId);
        if (!deliveryPerson || deliveryPerson.role !== "deliveryBoy") {
            return res.status(400).json({ message: "Invalid delivery person" });
        }

        order.deliveryPerson = deliveryPersonId;
        order.status = "assigned";
        order.assignedAt = new Date();
        await order.save();

        // Mark all notifications for this order as expired
        await Notification.updateMany(
            { order: orderId, status: "pending" },
            { status: "expired" }
        );

        await order.populate("user");
        await order.populate("shop");
        await order.populate({
            path: "items.item",
            model: "Item"
        });
        await order.populate("deliveryPerson");

        return res.status(200).json(order);
    } catch (error) {
        return res.status(500).json(`Assign delivery person failed: ${error}`);
    }
};

// Broadcast order to all delivery persons (Owner only) - creates notifications
export const broadcastOrder = async (req, res) => {
    try {
        const { orderId } = req.params;

        if (!orderId) {
            return res.status(400).json({ message: "Order ID is required" });
        }

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        // Check if order is already assigned
        if (order.status !== "pending") {
            return res.status(400).json({ message: "Order is already assigned" });
        }

        // Check if order is already broadcasted - if so, check if notifications still exist
        const existingNotifications = await Notification.find({ 
            order: orderId 
        });
        
        // Get all delivery persons
        const deliveryPersons = await User.find({ role: "deliveryBoy" }).select("_id");
        
        if (deliveryPersons.length === 0) {
            return res.status(400).json({ message: "No delivery persons available" });
        }

        // If notifications already exist, check if we need to create new ones
        if (existingNotifications.length > 0) {
            // Check if there are any pending notifications
            const pendingNotifications = existingNotifications.filter(n => n.status === "pending");
            
            if (pendingNotifications.length > 0) {
                // Order already has pending notifications, don't create duplicates
                return res.status(200).json({ 
                    message: `Order already broadcasted to ${pendingNotifications.length} delivery persons`,
                    order 
                });
            }
            
            // If all notifications are expired/accepted, we can rebroadcast
            // Delete old notifications first
            await Notification.deleteMany({ order: orderId });
        }

        // Create notifications for all delivery persons
        const notifications = deliveryPersons.map(dp => ({
            order: orderId,
            deliveryPerson: dp._id,
            status: "pending"
        }));

        try {
            await Notification.insertMany(notifications);
        } catch (insertError) {
            console.error("Error inserting notifications:", insertError);
            // If insertMany fails, try inserting one by one to avoid duplicates
            for (const notification of notifications) {
                try {
                    await Notification.create(notification);
                } catch (err) {
                    // Skip if duplicate or other error
                    console.error("Error creating notification:", err);
                }
            }
        }
        
        // Mark order as broadcasted
        order.broadcastedAt = new Date();
        await order.save();

        await order.populate("user");
        await order.populate("shop");
        await order.populate({
            path: "items.item",
            model: "Item"
        });

        return res.status(200).json({ 
            message: `Order broadcasted to ${deliveryPersons.length} delivery persons`,
            order 
        });
    } catch (error) {
        console.error("Broadcast order error:", error);
        return res.status(500).json({ 
            message: `Broadcast order failed: ${error.message || error}` 
        });
    }
};

// Accept order by delivery person
export const acceptOrder = async (req, res) => {
    try {
        const { orderId } = req.params;

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        // Check if order is already assigned
        if (order.status !== "pending" || order.deliveryPerson) {
            return res.status(400).json({ message: "Order is already assigned to another delivery person" });
        }

        // Check if user has a pending notification for this order
        const notification = await Notification.findOne({
            order: orderId,
            deliveryPerson: req.userId,
            status: "pending"
        });

        if (!notification) {
            return res.status(403).json({ message: "You don't have a pending notification for this order" });
        }

        // Use transaction to ensure atomicity
        const session = await mongoose.startSession();
        session.startTransaction();

        try {
            // Mark notification as accepted
            notification.status = "accepted";
            notification.acceptedAt = new Date();
            await notification.save({ session });

            // Mark all other notifications for this order as expired
            await Notification.updateMany(
                { 
                    order: orderId, 
                    _id: { $ne: notification._id },
                    status: "pending"
                },
                { status: "expired" },
                { session }
            );

            // Assign order to this delivery person
            order.deliveryPerson = req.userId;
            order.status = "assigned";
            order.assignedAt = new Date();
            await order.save({ session });

            await session.commitTransaction();

            await order.populate("user");
            await order.populate("shop");
            await order.populate({
                path: "items.item",
                model: "Item"
            });
            await order.populate("deliveryPerson");

            return res.status(200).json(order);
        } catch (error) {
            await session.abortTransaction();
            throw error;
        } finally {
            session.endSession();
        }
    } catch (error) {
        return res.status(500).json(`Accept order failed: ${error}`);
    }
};

// Decline/Remove notification by delivery person
export const declineNotification = async (req, res) => {
    try {
        const { notificationId } = req.params;

        // Find the notification
        const notification = await Notification.findOne({
            _id: notificationId,
            deliveryPerson: req.userId,
            status: "pending"
        });

        if (!notification) {
            return res.status(404).json({ message: "Notification not found or already processed" });
        }

        // Mark notification as expired (declined)
        notification.status = "expired";
        await notification.save();

        return res.status(200).json({ message: "Notification declined successfully" });
    } catch (error) {
        console.error("Decline notification error:", error);
        return res.status(500).json({ message: `Decline notification failed: ${error.message || error}` });
    }
};

// Update order status (Delivery person)
export const updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;

        const validStatuses = ["assigned", "on_the_way", "delivered", "payment_confirmed"];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: "Invalid status" });
        }

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        // Verify that the delivery person is assigned to this order
        if (order.deliveryPerson.toString() !== req.userId) {
            return res.status(403).json({ message: "You are not assigned to this order" });
        }

        order.status = status;

        // Track timestamps for each status change
        if (status === "on_the_way" && !order.onTheWayAt) {
            order.onTheWayAt = new Date();
        } else if (status === "delivered") {
            order.deliveredAt = new Date();
        } else if (status === "payment_confirmed") {
            order.paymentConfirmedAt = new Date();
        }

        await order.save();

        await order.populate("user");
        await order.populate("shop");
        await order.populate({
            path: "items.item",
            model: "Item"
        });
        await order.populate("deliveryPerson");

        return res.status(200).json(order);
    } catch (error) {
        return res.status(500).json(`Update order status failed: ${error}`);
    }
};

// Get order by ID
export const getOrderById = async (req, res) => {
    try {
        const { orderId } = req.params;

        const order = await Order.findById(orderId)
            .populate("user")
            .populate("shop")
            .populate({
                path: "items.item",
                model: "Item"
            })
            .populate("deliveryPerson");

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        return res.status(200).json(order);
    } catch (error) {
        return res.status(500).json(`Get order failed: ${error}`);
    }
};

// Get all delivery persons (for owner to assign orders)
export const getDeliveryPersons = async (req, res) => {
    try {
        const deliveryPersons = await User.find({ role: "deliveryBoy" })
            .select("fullName email mobileNumber _id");

        return res.status(200).json(deliveryPersons);
    } catch (error) {
        return res.status(500).json(`Get delivery persons failed: ${error}`);
    }
};
