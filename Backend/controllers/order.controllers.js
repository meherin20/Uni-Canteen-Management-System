import Order from "../models/order.model.js";
import Cart from "../models/cart.model.js";
import User from "../models/user.model.js";
import Shop from "../models/shop.model.js";
import Item from "../models/item.model.js";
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
            if (directBeverage && directBeverage.name) {
                beverage = {
                    name: directBeverage.name,
                    price: directBeverage.price || 0
                };
                subtotal += beverage.price;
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
            beverage = cart.beverage || { name: null, price: 0 };
            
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
            cart.beverage = { name: null, price: 0 };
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

        return res.status(200).json(orders);
    } catch (error) {
        return res.status(500).json(`Get owner orders failed: ${error}`);
    }
};

// Get delivery person's orders
export const getDeliveryPersonOrders = async (req, res) => {
    try {
        const orders = await Order.find({ deliveryPerson: req.userId })
            .populate("user")
            .populate("shop")
            .populate({
                path: "items.item",
                model: "Item"
            })
            .sort({ createdAt: -1 });

        return res.status(200).json(orders);
    } catch (error) {
        return res.status(500).json(`Get delivery person orders failed: ${error}`);
    }
};

// Assign order to delivery person (Owner only)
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

        // Allow any owner to assign any order (as per requirement: any owner can see all orders)
        // No need to check shop ownership

        // Verify delivery person exists and has correct role
        const deliveryPerson = await User.findById(deliveryPersonId);
        if (!deliveryPerson || deliveryPerson.role !== "deliveryBoy") {
            return res.status(400).json({ message: "Invalid delivery person" });
        }

        order.deliveryPerson = deliveryPersonId;
        order.status = "assigned";
        order.assignedAt = new Date();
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
        return res.status(500).json(`Assign delivery person failed: ${error}`);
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

        if (status === "delivered") {
            order.deliveredAt = new Date();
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
