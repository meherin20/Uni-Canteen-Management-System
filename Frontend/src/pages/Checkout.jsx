import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { serverUrl } from "../App";
import { setCartData, clearCart } from "../redux/cartSlice";
import { addOrder } from "../redux/orderSlice";
import Nav from "../components/Nav";
import { IoIosArrowRoundBack } from "react-icons/io";
import { ClipLoader } from "react-spinners";
import useGetCart from "../hooks/useGetCart";
import { FaShoppingBag, FaMapMarkerAlt, FaCreditCard, FaChevronDown, FaChevronUp } from "react-icons/fa";
import { GiWaterBottle } from "react-icons/gi";

function Checkout() {
    useGetCart();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { cartData } = useSelector((state) => state.cart);
    const { userData } = useSelector((state) => state.user);
    const [loading, setLoading] = useState(false);
    const [localCart, setLocalCart] = useState(null);
    
    // Redirect to login if not logged in
    useEffect(() => {
        if (!userData) {
            navigate("/signin");
        }
    }, [userData, navigate]);

    // Check localStorage for cart items if server cart is empty
    useEffect(() => {
        if (userData && (!cartData || !cartData.items || cartData.items.length === 0)) {
            const localCartStr = localStorage.getItem('localCart');
            if (localCartStr) {
                try {
                    const parsedCart = JSON.parse(localCartStr);
                    if (parsedCart.items && parsedCart.items.length > 0) {
                        setLocalCart(parsedCart);
                    }
                } catch (e) {
                    console.error("Error parsing local cart:", e);
                }
            }
        }
    }, [userData, cartData]);

    // Form state
    const [deliveryLocation, setDeliveryLocation] = useState({
        name: "",
        address: "",
        mobileNumber: "",
        roomNumber: "",
        floor: 1
    });
    const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
    const [beverage, setBeverage] = useState({ name: null, quantity: 0 });
    const [beverageExpanded, setBeverageExpanded] = useState(false);

    // Calculate delivery charge
    const calculateDeliveryCharge = (floor) => {
        const baseCharge = 20;
        // Floors 1-5: Base charge only (20৳)
        // Floors 6-9: Base charge + 30৳ extra (50৳)
        if (floor >= 6 && floor <= 9) {
            return baseCharge + 30;
        }
        return baseCharge;
    };

    // Use server cart if available, otherwise use localStorage cart
    const activeCart = (cartData && cartData.items && cartData.items.length > 0) ? cartData : localCart;
    const isLocalCart = localCart && (!cartData || !cartData.items || cartData.items.length === 0);

    // Calculate totals
    const subtotal = activeCart?.items?.reduce((sum, item) => {
        // Handle both server cart format (item.item) and localStorage format (item)
        const itemData = item.item || item;
        const price = item.price || itemData?.price || 0;
        const quantity = item.quantity || 1;
        return sum + (price * quantity);
    }, 0) || 0;

    const beverageUnitPrice = beverage.name === "Water" ? 20 : beverage.name === "Coke" || beverage.name === "Sprite" ? 25 : 0;
    const beveragePrice = beverageUnitPrice * (beverage.quantity || 0);
    const itemSubtotal = subtotal + beveragePrice;
    const deliveryCharge = calculateDeliveryCharge(deliveryLocation.floor);
    const total = itemSubtotal + deliveryCharge;

    useEffect(() => {
        if (cartData?.beverage?.name) {
            setBeverage({ 
                name: cartData.beverage.name, 
                quantity: cartData.beverage.quantity || 1 
            });
            if (cartData.beverage.quantity > 0) {
                setBeverageExpanded(true);
            }
        } else if (localCart?.beverage?.name) {
            setBeverage({ 
                name: localCart.beverage.name, 
                quantity: localCart.beverage.quantity || 1 
            });
            if (localCart.beverage.quantity > 0) {
                setBeverageExpanded(true);
            }
        }
    }, [cartData, localCart]);

    const handleBeverageQuantityChange = async (beverageName, newQuantity) => {
        if (newQuantity < 0) return;
        
        const updatedBeverage = newQuantity === 0 
            ? { name: null, quantity: 0 }
            : { name: beverageName, quantity: newQuantity };
        
        setBeverage(updatedBeverage);
        
        // Auto-expand section when adding a beverage
        if (newQuantity > 0) {
            setBeverageExpanded(true);
        }
        
        if (isLocalCart) {
            // Update localStorage cart
            const unitPrice = beverageName === "Water" ? 20 : (beverageName === "Coke" || beverageName === "Sprite") ? 25 : 0;
            const updatedCart = { 
                ...localCart, 
                beverage: { 
                    name: updatedBeverage.name, 
                    quantity: updatedBeverage.quantity,
                    price: unitPrice * updatedBeverage.quantity 
                } 
            };
            localStorage.setItem('localCart', JSON.stringify(updatedCart));
            setLocalCart(updatedCart);
        } else {
            try {
                const response = await axios.put(
                    `${serverUrl}/api/cart/beverage`,
                    { 
                        beverageName: updatedBeverage.name, 
                        quantity: updatedBeverage.quantity 
                    },
                    { withCredentials: true }
                );
                dispatch(setCartData(response.data));
            } catch (error) {
                console.error("Error updating beverage:", error);
            }
        }
    };

    const handlePlaceOrder = async (e) => {
        e.preventDefault();

        // Validate all required fields
        const missingFields = [];
        if (!deliveryLocation.name || deliveryLocation.name.trim() === "") {
            missingFields.push("Full Name");
        }
        if (!deliveryLocation.address || deliveryLocation.address.trim() === "") {
            missingFields.push("Address");
        }
        if (!deliveryLocation.mobileNumber || deliveryLocation.mobileNumber.trim() === "") {
            missingFields.push("Phone Number");
        }
        if (!deliveryLocation.roomNumber || deliveryLocation.roomNumber.trim() === "") {
            missingFields.push("Room Number");
        }
        
        if (missingFields.length > 0) {
            alert(`Please fill in the following fields: ${missingFields.join(", ")}`);
            return;
        }

        if (!activeCart || !activeCart.items || activeCart.items.length === 0) {
            alert("Your cart is empty");
            return;
        }

        setLoading(true);
        try {
            let orderData;
            
            // If using localStorage cart, send items directly
            if (isLocalCart && localCart) {
                // Get shop name from localStorage cart or determine from items
                let shopName = localCart.shopName || null;
                
                if (!shopName) {
                    const firstItem = localCart.items[0];
                    if (firstItem) {
                        // Try to determine shop from item ID prefix
                        if (firstItem.itemId) {
                            if (firstItem.itemId.startsWith('olympia-')) {
                                shopName = "Olympia Kitchen";
                            } else if (firstItem.itemId.startsWith('khans-')) {
                                shopName = "Khans Kitchen";
                            } else if (firstItem.itemId.startsWith('brew-')) {
                                shopName = "Brew";
                            } else if (firstItem.itemId.startsWith('neptune-')) {
                                shopName = "Neptune";
                            } else if (firstItem.itemId.startsWith('cp-')) {
                                shopName = "CP";
                            }
                        }
                        // If still no shop name, try to find from shop context in sessionStorage
                        if (!shopName) {
                            const tempKitchenData = sessionStorage.getItem('tempKitchenData');
                            if (tempKitchenData) {
                                try {
                                    const kitchenData = JSON.parse(tempKitchenData);
                                    shopName = kitchenData.name;
                                } catch (e) {
                                    console.error("Error parsing temp kitchen data:", e);
                                }
                            }
                        }
                    }
                }
                
                if (!shopName) {
                    alert("Unable to determine shop. Please try adding items to cart again.");
                    setLoading(false);
                    return;
                }

                orderData = {
                    deliveryLocation,
                    paymentMethod,
                    items: localCart.items.map(cartItem => ({
                        item: cartItem.item || cartItem,
                        quantity: cartItem.quantity,
                        price: cartItem.price
                    })),
                    shopName: shopName,
                    beverage: (localCart.beverage && localCart.beverage.name && localCart.beverage.quantity > 0) 
                        ? { 
                            name: localCart.beverage.name, 
                            quantity: localCart.beverage.quantity || 1,
                            price: localCart.beverage.price || 0
                          }
                        : null
                };
            } else {
                // Normal flow - use server cart
                orderData = {
                    deliveryLocation,
                    paymentMethod
                };
            }

            const response = await axios.post(
                `${serverUrl}/api/order/place`,
                orderData,
                { withCredentials: true }
            );

            dispatch(addOrder(response.data));
            dispatch(clearCart());
            // Clear localStorage cart too
            localStorage.removeItem('localCart');
            setLocalCart(null);
            navigate("/orders");
        } catch (error) {
            console.error("Error placing order:", error);
            alert(error.response?.data?.message || "Failed to place order");
        } finally {
            setLoading(false);
        }
    };

    if (!activeCart || !activeCart.items || activeCart.items.length === 0) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50">
                <Nav />
                <div className="pt-32 pb-8 px-4 max-w-4xl mx-auto text-center">
                    <div className="bg-white rounded-3xl shadow-xl p-12 border border-gray-100">
                        <FaShoppingBag className="mx-auto text-6xl text-gray-300 mb-4" />
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
                        <p className="text-gray-600 mb-6">Add some delicious items to get started!</p>
                        <button
                            onClick={() => navigate("/")}
                            className="btn-primary text-white px-8 py-3 rounded-xl font-semibold"
                        >
                            Browse Kitchens
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50">
            <Nav />
            <div className="pt-28 pb-12 px-4 max-w-5xl mx-auto">
                <button
                    onClick={() => navigate(-1)}
                    className="mb-6 flex items-center gap-2 text-[#ff4d2d] hover:text-[#ff6b4d] transition-colors font-semibold"
                >
                    <IoIosArrowRoundBack size={24} />
                    <span>Back</span>
                </button>

                <div className="grid md:grid-cols-3 gap-6">
                    {/* Order Summary Card */}
                    <div className="md:col-span-1">
                        <div className="bg-white rounded-3xl shadow-xl p-6 border border-gray-100 sticky top-24">
                            <div className="flex items-center gap-3 mb-6">
                                <FaShoppingBag className="text-[#ff4d2d] text-xl" />
                                <h2 className="text-2xl font-bold text-gray-900">Order Summary</h2>
                            </div>
                            <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
                                {activeCart?.items?.map((cartItem, index) => {
                                    // Handle both server cart format (item.item) and localStorage format (item)
                                    const itemData = cartItem.item || cartItem;
                                    const itemName = itemData?.name || itemData || "Unknown Item";
                                    const price = cartItem.price || itemData?.price || 0;
                                    const quantity = cartItem.quantity || 1;
                                    return (
                                        <div key={index} className="flex justify-between items-start">
                                            <div className="flex-1">
                                                <p className="text-gray-800 font-medium">{itemName}</p>
                                                <p className="text-sm text-gray-500">Qty: {quantity}</p>
                                            </div>
                                            <span className="text-gray-700 font-semibold ml-4">{price * quantity}৳</span>
                                        </div>
                                    );
                                })}
                                {beverage && beverage.name && beverage.quantity > 0 && (
                                    <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                                        <div className="flex-1">
                                            <p className="text-gray-800 font-medium">{beverage.name}</p>
                                            <p className="text-sm text-gray-500">Qty: {beverage.quantity}</p>
                                        </div>
                                        <span className="text-gray-700 font-semibold ml-4">{beveragePrice}৳</span>
                                    </div>
                                )}
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal</span>
                                    <span className="font-semibold">{itemSubtotal}৳</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Delivery (Floor {deliveryLocation.floor})</span>
                                    <span className="font-semibold">{deliveryCharge}৳</span>
                                </div>
                                <div className="flex justify-between text-2xl font-extrabold text-gray-900 pt-4 border-t-2 border-gray-200">
                                    <span>Total</span>
                                    <span className="text-gradient">{total}৳</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Checkout Form */}
                    <div className="md:col-span-2">
                        <form onSubmit={handlePlaceOrder} className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100 space-y-8">
                            {/* Delivery Information */}
                            <div>
                                <div className="flex items-center gap-3 mb-6">
                                    <FaMapMarkerAlt className="text-[#ff4d2d] text-xl" />
                                    <h2 className="text-2xl font-bold text-gray-900">Delivery Information</h2>
                                </div>

                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Full Name *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            autoComplete="name"
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ff4d2d] focus:border-transparent transition-all"
                                            value={deliveryLocation.name}
                                            onChange={(e) => setDeliveryLocation({ ...deliveryLocation, name: e.target.value })}
                                            placeholder="Enter your name"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Phone Number *
                                        </label>
                                        <input
                                            type="tel"
                                            required
                                            autoComplete="tel"
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ff4d2d] focus:border-transparent transition-all"
                                            value={deliveryLocation.mobileNumber}
                                            onChange={(e) => setDeliveryLocation({ ...deliveryLocation, mobileNumber: e.target.value })}
                                            placeholder="01XXXXXXXXX"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Address *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            autoComplete="street-address"
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ff4d2d] focus:border-transparent transition-all"
                                            value={deliveryLocation.address}
                                            onChange={(e) => setDeliveryLocation({ ...deliveryLocation, address: e.target.value })}
                                            placeholder="Enter your address (e.g., Building name, Room details)"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Room Number *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            autoComplete="off"
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ff4d2d] focus:border-transparent transition-all"
                                            value={deliveryLocation.roomNumber}
                                            onChange={(e) => setDeliveryLocation({ ...deliveryLocation, roomNumber: e.target.value })}
                                            placeholder="e.g., 101, A-205"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Floor (1-9) *
                                        </label>
                                        <select
                                            required
                                            autoComplete="off"
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ff4d2d] focus:border-transparent transition-all bg-white"
                                            value={deliveryLocation.floor}
                                            onChange={(e) => setDeliveryLocation({ ...deliveryLocation, floor: parseInt(e.target.value) })}
                                        >
                                            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(floor => (
                                                <option key={floor} value={floor}>Floor {floor}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Beverage Selection */}
                            <div>
                                <button
                                    type="button"
                                    onClick={() => setBeverageExpanded(!beverageExpanded)}
                                    className="w-full flex items-center justify-between gap-3 mb-4 p-3 rounded-xl hover:bg-gray-50 transition-all group"
                                >
                                    <div className="flex items-center gap-3">
                                        <GiWaterBottle className="text-[#ff4d2d] text-xl" />
                                        <h3 className="text-xl font-bold text-gray-900">Add Beverage</h3>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {beverage.name && beverage.quantity > 0 && (
                                            <span className="text-sm font-semibold text-[#ff4d2d]">
                                                {beverage.quantity} {beverage.name}
                                            </span>
                                        )}
                                        {beverageExpanded ? (
                                            <FaChevronUp className="text-[#ff4d2d] text-lg transition-transform" />
                                        ) : (
                                            <FaChevronDown className="text-gray-400 group-hover:text-[#ff4d2d] text-lg transition-transform" />
                                        )}
                                    </div>
                                </button>
                                {beverageExpanded && (
                                    <div className="space-y-3 animate-fade-in">
                                        {["Water", "Coke", "Sprite"].map((bev) => {
                                            const bevQuantity = beverage.name === bev ? beverage.quantity : 0;
                                            const bevUnitPrice = bev === "Water" ? 20 : 25;
                                            return (
                                                <div 
                                                    key={bev}
                                                    className={`p-4 rounded-xl border-2 transition-all ${
                                                        bevQuantity > 0
                                                            ? "border-[#ff4d2d] bg-gradient-to-r from-[#ff4d2d]/10 to-[#ff6b4d]/10 shadow-md"
                                                            : "border-gray-200 hover:border-[#ff4d2d]/50 hover:bg-gray-50"
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex-1">
                                                            <h4 className="font-semibold text-gray-900 mb-1">{bev}</h4>
                                                            <p className="text-sm text-gray-600">{bevUnitPrice}৳ each</p>
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleBeverageQuantityChange(bev, Math.max(0, bevQuantity - 1))}
                                                                className="w-8 h-8 rounded-full border-2 border-gray-300 hover:border-[#ff4d2d] hover:bg-[#ff4d2d] hover:text-white flex items-center justify-center transition-all font-bold text-gray-600 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                                                                disabled={bevQuantity === 0}
                                                            >
                                                                -
                                                            </button>
                                                            <span className="w-12 text-center font-bold text-gray-900 text-lg">
                                                                {bevQuantity}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleBeverageQuantityChange(bev, bevQuantity + 1)}
                                                                className="w-8 h-8 rounded-full border-2 border-gray-300 hover:border-[#ff4d2d] hover:bg-[#ff4d2d] hover:text-white flex items-center justify-center transition-all font-bold text-gray-600 hover:text-white"
                                                            >
                                                                +
                                                            </button>
                                                        </div>
                                                    </div>
                                                    {bevQuantity > 0 && (
                                                        <div className="mt-2 pt-2 border-t border-gray-200">
                                                            <p className="text-sm text-gray-700 font-medium text-right">
                                                                {bevQuantity} × {bevUnitPrice}৳ = {bevQuantity * bevUnitPrice}৳
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Payment Method */}
                            <div>
                                <div className="flex items-center gap-3 mb-4">
                                    <FaCreditCard className="text-[#ff4d2d] text-xl" />
                                    <h3 className="text-xl font-bold text-gray-900">Payment Method *</h3>
                                </div>
                                <div className="space-y-3">
                                    {["Cash on Delivery", "bKash", "Nagad"].map((method) => (
                                        <label
                                            key={method}
                                            className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                                                paymentMethod === method
                                                    ? "border-[#ff4d2d] bg-gradient-to-r from-[#ff4d2d]/10 to-[#ff6b4d]/10 shadow-md"
                                                    : "border-gray-200 hover:border-[#ff4d2d]/50 hover:bg-gray-50"
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="paymentMethod"
                                                value={method}
                                                checked={paymentMethod === method}
                                                onChange={(e) => setPaymentMethod(e.target.value)}
                                                className="mr-4 w-5 h-5 text-[#ff4d2d] focus:ring-[#ff4d2d]"
                                            />
                                            <span className="font-semibold text-gray-900">{method}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full btn-primary text-white px-6 py-4 rounded-xl font-bold text-lg disabled:opacity-50 flex items-center justify-center gap-3"
                            >
                                {loading ? (
                                    <>
                                        <ClipLoader size={24} color="white" />
                                        <span>Placing Order...</span>
                                    </>
                                ) : (
                                    <>
                                        <FaShoppingBag />
                                        <span>Place Order - {total}৳</span>
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Checkout;
