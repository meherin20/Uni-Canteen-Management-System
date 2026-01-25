import Cart from "../models/cart.model.js";
import Item from "../models/item.model.js";
import Shop from "../models/shop.model.js";

// Get user's cart
export const getCart = async (req, res) => {
    try {
        let cart = await Cart.findOne({ user: req.userId }).populate({
            path: "items.item",
            model: "Item"
        }).populate("shop");

        if (!cart) {
            cart = await Cart.create({
                user: req.userId,
                items: [],
                beverage: { name: null, quantity: 0, price: 0 }
            });
        }

        return res.status(200).json(cart);
    } catch (error) {
        return res.status(500).json(`Get cart failed: ${error}`);
    }
};

// Add item to cart
export const addToCart = async (req, res) => {
    try {
        const { itemId, quantity } = req.body;

        if (!itemId || !quantity || quantity < 1) {
            return res.status(400).json({ message: "Item ID and quantity are required" });
        }

        const item = await Item.findById(itemId);
        if (!item) {
            return res.status(404).json({ message: "Item not found" });
        }

        let cart = await Cart.findOne({ user: req.userId });

        // If cart doesn't exist, create it
        if (!cart) {
            cart = await Cart.create({
                user: req.userId,
                shop: item.shop,
                items: [],
                beverage: { name: null, quantity: 0, price: 0 }
            });
        }

        // Check if cart has items from a different shop
        if (cart.shop && cart.shop.toString() !== item.shop.toString()) {
            return res.status(400).json({ 
                message: "Cannot add items from different shops. Please clear your cart first." 
            });
        }

        // Set shop if not set
        if (!cart.shop) {
            cart.shop = item.shop;
        }

        // Check if item already exists in cart
        const existingItemIndex = cart.items.findIndex(
            cartItem => cartItem.item.toString() === itemId
        );

        if (existingItemIndex > -1) {
            // Update quantity
            cart.items[existingItemIndex].quantity += quantity;
        } else {
            // Add new item
            cart.items.push({
                item: itemId,
                quantity: quantity,
                price: item.price
            });
        }

        await cart.save();
        await cart.populate({
            path: "items.item",
            model: "Item"
        });
        await cart.populate("shop");

        return res.status(200).json(cart);
    } catch (error) {
        return res.status(500).json(`Add to cart failed: ${error}`);
    }
};

// Remove item from cart
export const removeFromCart = async (req, res) => {
    try {
        const { itemId } = req.params;

        const cart = await Cart.findOne({ user: req.userId });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        cart.items = cart.items.filter(
            cartItem => cartItem.item.toString() !== itemId
        );

        // If cart is empty, reset shop
        if (cart.items.length === 0) {
            cart.shop = null;
        }

        await cart.save();
        await cart.populate({
            path: "items.item",
            model: "Item"
        });
        await cart.populate("shop");

        return res.status(200).json(cart);
    } catch (error) {
        return res.status(500).json(`Remove from cart failed: ${error}`);
    }
};

// Update item quantity in cart
export const updateCartItemQuantity = async (req, res) => {
    try {
        const { itemId } = req.params;
        const { quantity } = req.body;

        if (!quantity || quantity < 1) {
            return res.status(400).json({ message: "Quantity must be at least 1" });
        }

        const cart = await Cart.findOne({ user: req.userId });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        const itemIndex = cart.items.findIndex(
            cartItem => cartItem.item.toString() === itemId
        );

        if (itemIndex === -1) {
            return res.status(404).json({ message: "Item not found in cart" });
        }

        cart.items[itemIndex].quantity = quantity;
        await cart.save();
        await cart.populate({
            path: "items.item",
            model: "Item"
        });
        await cart.populate("shop");

        return res.status(200).json(cart);
    } catch (error) {
        return res.status(500).json(`Update cart item failed: ${error}`);
    }
};

// Clear cart
export const clearCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.userId });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        cart.items = [];
        cart.shop = null;
            cart.beverage = { name: null, quantity: 0, price: 0 };
        await cart.save();

        return res.status(200).json({ message: "Cart cleared successfully", cart });
    } catch (error) {
        return res.status(500).json(`Clear cart failed: ${error}`);
    }
};

// Update beverage selection
export const updateBeverage = async (req, res) => {
    try {
        const { beverageName, quantity } = req.body;

        const beveragePrices = {
            "Water": 20,
            "Coke": 25,
            "Sprite": 25
        };

        let cart = await Cart.findOne({ user: req.userId });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        if (beverageName === null || beverageName === "" || quantity === 0 || quantity === null) {
            cart.beverage = { name: null, quantity: 0, price: 0 };
        } else if (beveragePrices[beverageName] && quantity > 0) {
            const unitPrice = beveragePrices[beverageName];
            cart.beverage = {
                name: beverageName,
                quantity: quantity,
                price: unitPrice * quantity
            };
        } else {
            return res.status(400).json({ message: "Invalid beverage selection or quantity" });
        }

        await cart.save();
        await cart.populate({
            path: "items.item",
            model: "Item"
        });
        await cart.populate("shop");

        return res.status(200).json(cart);
    } catch (error) {
        return res.status(500).json(`Update beverage failed: ${error}`);
    }
};
