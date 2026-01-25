import React, { useState, memo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";
import { setCartData } from "../redux/cartSlice";
import { FaPlus, FaMinus } from "react-icons/fa";
import { ClipLoader } from "react-spinners";

function ItemCard({ item, shopName }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { cartData } = useSelector((state) => state.cart);
    const { userData } = useSelector((state) => state.user);
    const [loading, setLoading] = useState(false);
    const [quantity, setQuantity] = useState(0);
    
    // Get local cart for non-logged in users
    const getLocalCart = () => {
        if (typeof window !== 'undefined') {
            const localCart = localStorage.getItem('localCart');
            const parsed = localCart ? JSON.parse(localCart) : { items: [], shopName: null };
            // Ensure shopName exists
            if (!parsed.shopName && shopName) {
                parsed.shopName = shopName;
            }
            return parsed;
        }
        return { items: [], shopName: shopName || null };
    };
    
    const updateLocalCart = (cart) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('localCart', JSON.stringify(cart));
        }
    };

    // Check if item is in cart
    React.useEffect(() => {
        if (userData && cartData?.items) {
            const cartItem = cartData.items.find(
                (ci) => ci.item._id === item._id
            );
            setQuantity(cartItem ? cartItem.quantity : 0);
        } else if (!userData) {
            const localCart = getLocalCart();
            const cartItem = localCart.items.find(
                (ci) => ci.itemId === item._id
            );
            setQuantity(cartItem ? cartItem.quantity : 0);
        }
    }, [cartData, item._id, userData]);

    const addToCart = async () => {
        if (!userData) {
            // For non-logged in users, use local storage
            const localCart = getLocalCart();
            const existingItemIndex = localCart.items.findIndex(ci => ci.itemId === item._id);
            
            if (existingItemIndex > -1) {
                localCart.items[existingItemIndex].quantity += 1;
            } else {
                localCart.items.push({
                    itemId: item._id,
                    item: item,
                    quantity: 1,
                    price: item.price
                });
            }
            // Ensure shopName is set
            if (shopName && !localCart.shopName) {
                localCart.shopName = shopName;
            }
            updateLocalCart(localCart);
            setQuantity(existingItemIndex > -1 ? localCart.items[existingItemIndex].quantity : 1);
            // Dispatch custom event to update cart count in other components
            if (typeof window !== 'undefined') {
                window.dispatchEvent(new Event('cartUpdated'));
            }
            return;
        }
        
        // For logged-in users, try to add to server cart, fallback to localStorage if item not in database
        setLoading(true);
        try {
            // Check if item ID is a temporary ID (like "olympia-1")
            let actualItemId = item._id;
            const isTemporaryId = !item._id || item._id.startsWith('olympia-') || item._id.startsWith('khans-') || item._id.startsWith('brew-') || item._id.startsWith('neptune-') || item._id.startsWith('cp-');
            
            // If temporary ID, try to find the real item in database by name
            if (isTemporaryId && item.name) {
                try {
                    // Get shop ID from the current shop context or find by name
                    const shopResponse = await axios.get(
                        `${serverUrl}/api/shop/get-by-city/UIU Campus`,
                        { withCredentials: true }
                    );
                    const shops = shopResponse.data || [];
                    
                    // Find shop by matching item name pattern (e.g., Olympia items -> Olympia Kitchen)
                    let targetShop = null;
                    if (item._id.startsWith('olympia-')) {
                        targetShop = shops.find(s => s.name === "Olympia Kitchen");
                    } else if (item._id.startsWith('khans-')) {
                        targetShop = shops.find(s => s.name === "Khans Kitchen");
                    } else if (item._id.startsWith('brew-')) {
                        targetShop = shops.find(s => s.name === "Brew");
                    } else if (item._id.startsWith('neptune-')) {
                        targetShop = shops.find(s => s.name === "Neptune");
                    } else if (item._id.startsWith('cp-')) {
                        targetShop = shops.find(s => s.name === "CP");
                    }
                    
                    if (targetShop) {
                        // Fetch items for this shop
                        const itemsResponse = await axios.get(
                            `${serverUrl}/api/item/shop/${targetShop._id}`,
                            { withCredentials: true }
                        );
                        // Find item by name (case-insensitive)
                        const realItem = itemsResponse.data.find(
                            i => i.name.toLowerCase().trim() === item.name.toLowerCase().trim()
                        );
                        if (realItem) {
                            actualItemId = realItem._id;
                        }
                    }
                } catch (findError) {
                    console.error("Error finding real item:", findError);
                    // Will fall through to use localStorage fallback
                }
            }
            
            // Try to add to server cart
            try {
                const response = await axios.post(
                    `${serverUrl}/api/cart/add`,
                    { itemId: actualItemId, quantity: 1 },
                    { withCredentials: true }
                );
                // Update Redux cart state with the response
                dispatch(setCartData(response.data));
                // Update local quantity state
                const addedItem = response.data.items.find(
                    (ci) => ci.item._id === actualItemId || ci.item.toString() === actualItemId
                );
                setQuantity(addedItem ? addedItem.quantity : 1);
                setLoading(false);
                return;
            } catch (serverError) {
                // If server error (item not found), use localStorage as fallback
                if (serverError.response?.status === 404 || serverError.response?.data?.message?.includes("not found")) {
                    console.log("Item not in database, using localStorage fallback");
                    // Use localStorage for logged-in users when item not in database
                    const localCart = getLocalCart();
                    const existingItemIndex = localCart.items.findIndex(ci => ci.itemId === item._id);
                    
                    if (existingItemIndex > -1) {
                        localCart.items[existingItemIndex].quantity += 1;
                    } else {
                        localCart.items.push({
                            itemId: item._id,
                            item: item,
                            quantity: 1,
                            price: item.price
                        });
                    }
                    // Ensure shopName is set
                    if (shopName && !localCart.shopName) {
                        localCart.shopName = shopName;
                    }
                    updateLocalCart(localCart);
                    setQuantity(existingItemIndex > -1 ? localCart.items[existingItemIndex].quantity : 1);
                    // Dispatch custom event to update cart count
                    if (typeof window !== 'undefined') {
                        window.dispatchEvent(new Event('cartUpdated'));
                    }
                    setLoading(false);
                    return;
                }
                // Re-throw other errors
                throw serverError;
            }
        } catch (error) {
            console.error("Error adding to cart:", error);
            const errorMessage = error.response?.data?.message || error.message || "Failed to add to cart";
            
            // If error is about different shop, show helpful message
            if (errorMessage.includes("different shops") || errorMessage.includes("different shop")) {
                if (confirm("Your cart contains items from a different kitchen. Would you like to clear your cart and add this item?")) {
                    // Clear cart and retry
                    try {
                        await axios.delete(`${serverUrl}/api/cart/clear`, { withCredentials: true });
                        // Re-find item ID if needed
                        let actualItemId = item._id;
                        const isTemporaryId = !item._id || item._id.startsWith('olympia-') || item._id.startsWith('khans-') || item._id.startsWith('brew-') || item._id.startsWith('neptune-') || item._id.startsWith('cp-');
                        
                        if (isTemporaryId && item.name) {
                            try {
                                const shopResponse = await axios.get(
                                    `${serverUrl}/api/shop/get-by-city/UIU Campus`,
                                    { withCredentials: true }
                                );
                                const shops = shopResponse.data || [];
                                let targetShop = null;
                                if (item._id.startsWith('olympia-')) {
                                    targetShop = shops.find(s => s.name === "Olympia Kitchen");
                                } else if (item._id.startsWith('khans-')) {
                                    targetShop = shops.find(s => s.name === "Khans Kitchen");
                                } else if (item._id.startsWith('brew-')) {
                                    targetShop = shops.find(s => s.name === "Brew");
                                } else if (item._id.startsWith('neptune-')) {
                                    targetShop = shops.find(s => s.name === "Neptune");
                                } else if (item._id.startsWith('cp-')) {
                                    targetShop = shops.find(s => s.name === "CP");
                                }
                                
                                if (targetShop) {
                                    const itemsResponse = await axios.get(
                                        `${serverUrl}/api/item/shop/${targetShop._id}`,
                                        { withCredentials: true }
                                    );
                                    const realItem = itemsResponse.data.find(
                                        i => i.name.toLowerCase().trim() === item.name.toLowerCase().trim()
                                    );
                                    if (realItem) {
                                        actualItemId = realItem._id;
                                    }
                                }
                            } catch (findError) {
                                // Use original ID
                            }
                        }
                        
                        const retryResponse = await axios.post(
                            `${serverUrl}/api/cart/add`,
                            { itemId: actualItemId, quantity: 1 },
                            { withCredentials: true }
                        );
                        dispatch(setCartData(retryResponse.data));
                        const addedItem = retryResponse.data.items.find(
                            (ci) => ci.item._id === actualItemId || ci.item.toString() === actualItemId
                        );
                        setQuantity(addedItem ? addedItem.quantity : 1);
                    } catch (retryError) {
                        console.error("Error retrying add to cart:", retryError);
                        // Fallback to localStorage
                        const localCart = getLocalCart();
                        const existingItemIndex = localCart.items.findIndex(ci => ci.itemId === item._id);
                        if (existingItemIndex > -1) {
                            localCart.items[existingItemIndex].quantity += 1;
                        } else {
                            localCart.items.push({
                                itemId: item._id,
                                item: item,
                                quantity: 1,
                                price: item.price
                            });
                        }
                        // Ensure shopName is set
                        if (shopName && !localCart.shopName) {
                            localCart.shopName = shopName;
                        }
                        updateLocalCart(localCart);
                        setQuantity(existingItemIndex > -1 ? localCart.items[existingItemIndex].quantity : 1);
                        window.dispatchEvent(new Event('cartUpdated'));
                    }
                }
            } else {
                // For other errors, try localStorage fallback
                const localCart = getLocalCart();
                const existingItemIndex = localCart.items.findIndex(ci => ci.itemId === item._id);
                if (existingItemIndex > -1) {
                    localCart.items[existingItemIndex].quantity += 1;
                } else {
                    localCart.items.push({
                        itemId: item._id,
                        item: item,
                        quantity: 1,
                        price: item.price
                    });
                }
                // Ensure shopName is set
                if (shopName && !localCart.shopName) {
                    localCart.shopName = shopName;
                }
                updateLocalCart(localCart);
                setQuantity(existingItemIndex > -1 ? localCart.items[existingItemIndex].quantity : 1);
                window.dispatchEvent(new Event('cartUpdated'));
            }
        } finally {
            setLoading(false);
        }
    };

    const updateQuantity = async (newQuantity) => {
        if (newQuantity < 1) return;
        
        if (!userData) {
            const localCart = getLocalCart();
            const itemIndex = localCart.items.findIndex(ci => ci.itemId === item._id);
            if (itemIndex > -1) {
                localCart.items[itemIndex].quantity = newQuantity;
                updateLocalCart(localCart);
                setQuantity(newQuantity);
                // Dispatch custom event to update cart count
                if (typeof window !== 'undefined') {
                    window.dispatchEvent(new Event('cartUpdated'));
                }
            }
            return;
        }
        
        setLoading(true);
        try {
            const response = await axios.put(
                `${serverUrl}/api/cart/update-quantity/${item._id}`,
                { quantity: newQuantity },
                { withCredentials: true }
            );
            dispatch(setCartData(response.data));
            // Update local quantity state immediately
            setQuantity(newQuantity);
        } catch (error) {
            console.error("Error updating cart:", error);
            alert(error.response?.data?.message || "Failed to update quantity");
        } finally {
            setLoading(false);
        }
    };

    const removeFromCart = async () => {
        if (!userData) {
            const localCart = getLocalCart();
            localCart.items = localCart.items.filter(ci => ci.itemId !== item._id);
            updateLocalCart(localCart);
            setQuantity(0);
            // Dispatch custom event to update cart count
            if (typeof window !== 'undefined') {
                window.dispatchEvent(new Event('cartUpdated'));
            }
            return;
        }
        
        setLoading(true);
        try {
            const response = await axios.delete(
                `${serverUrl}/api/cart/remove/${item._id}`,
                { withCredentials: true }
            );
            dispatch(setCartData(response.data));
        } catch (error) {
            console.error("Error removing from cart:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden group hover:shadow-xl transition-all duration-300">
            <div className="relative h-52 overflow-hidden">
                <img 
                    src={item.image || "https://via.placeholder.com/400x200?text=Food+Image"} 
                    alt={item.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                        // Fallback to placeholder if image fails to load
                        e.target.src = "https://via.placeholder.com/400x200?text=Food+Image";
                        e.target.onerror = null; // Prevent infinite loop
                    }}
                />
                <div className="absolute top-3 right-3">
                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold shadow-lg backdrop-blur-sm ${
                        item.foodType === "Veg" 
                            ? "bg-green-500/90 text-white" 
                            : "bg-red-500/90 text-white"
                    }`}>
                        {item.foodType}
                    </span>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
            <div className="p-5">
                <h3 className="font-bold text-lg text-gray-900 mb-1.5 line-clamp-1">{item.name}</h3>
                <p className="text-sm text-gray-500 mb-3 font-medium">{item.category}</p>
                <div className="flex items-center justify-between">
                    <div>
                        <span className="text-2xl font-extrabold bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] bg-clip-text text-transparent">{item.price}৳</span>
                    </div>
                    {quantity === 0 ? (
                        <button
                            onClick={addToCart}
                            disabled={loading}
                            className="bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] text-white px-5 py-2.5 rounded-xl font-semibold disabled:opacity-50 flex items-center gap-2 text-sm shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                        >
                            {loading ? (
                                <ClipLoader size={16} color="white" />
                            ) : (
                                <>
                                    <FaPlus size={14} />
                                    Add
                                </>
                            )}
                        </button>
                    ) : (
                        <div className="flex items-center gap-3 bg-gradient-to-r from-[#ff4d2d]/10 to-[#ff6b4d]/10 rounded-xl px-4 py-2.5 border border-[#ff4d2d]/20">
                            <button
                                onClick={() => updateQuantity(quantity - 1)}
                                disabled={loading}
                                className="text-[#ff4d2d] hover:bg-[#ff4d2d] hover:text-white rounded-lg p-1.5 transition-all duration-200 disabled:opacity-50 shadow-sm"
                            >
                                <FaMinus size={14} />
                            </button>
                            <span className="font-bold text-[#ff4d2d] min-w-[24px] text-center text-lg">
                                {loading ? <ClipLoader size={16} color="#ff4d2d" /> : quantity}
                            </span>
                            <button
                                onClick={() => updateQuantity(quantity + 1)}
                                disabled={loading}
                                className="text-[#ff4d2d] hover:bg-[#ff4d2d] hover:text-white rounded-lg p-1.5 transition-all duration-200 disabled:opacity-50 shadow-sm"
                            >
                                <FaPlus size={14} />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default memo(ItemCard);
