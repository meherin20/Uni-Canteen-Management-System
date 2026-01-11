import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaShoppingCart, FaSignInAlt } from "react-icons/fa";
import axios from "axios";
import { serverUrl } from "../App";
import { useSelector, useDispatch } from "react-redux";
import { setShopsInMyCity } from "../redux/userSlice";
import { setCartData } from "../redux/cartSlice";
import useGetCart from "../hooks/useGetCart";
import { migrateLocalCartToServer } from "../utils/migrateLocalCart";
// Import kitchen images
import olympiaImg from "../assets/olympia.png";
import khansImg from "../assets/khanspic.png";
import brewImg from "../assets/brew.png";
import neptuneImg from "../assets/neptune.png";
import cpImg from "../assets/cp.png";
import bhortaImg from "../assets/bhortas.jpeg";
import khichuriDimImg from "../assets/Egg-Khichuri.png";
import friedRiceImg from "../assets/friedrice.png";
import machImg from "../assets/mach.png";
import khichuriMurgiImg from "../assets/khichurimurgi.png";
import teheriImg from "../assets/teheri.png";
import polaoRoastImg from "../assets/polao-roast.png";
import shadaBhatImg from "../assets/shadabhaat.png";

function Landing() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { userData } = useSelector((state) => state.user);
    const { cartData } = useSelector((state) => state.cart);
    const [shops, setShops] = useState([]);
    const [loading, setLoading] = useState(true);
    const [localCartCount, setLocalCartCount] = useState(0);
    
    // Hardcoded kitchen data with menu items - fallback if shops not in database
    const defaultKitchens = [
        { 
            name: "Olympia Kitchen", 
            image: olympiaImg,
            items: [
                { _id: "olympia-1", name: "Fried Rice + Chicken Curry", price: 120, category: "Fast Food", foodType: "NonVeg", image: friedRiceImg },
                { _id: "olympia-2", name: "Khichuri + Dim", price: 60, category: "Fast Food", foodType: "Veg", image: khichuriDimImg },
                { _id: "olympia-3", name: "Khichuri + Murgi", price: 90, category: "Fast Food", foodType: "NonVeg", image: khichuriMurgiImg },
                { _id: "olympia-4", name: "Teheri", price: 120, category: "Fast Food", foodType: "NonVeg", image: teheriImg },
                { _id: "olympia-5", name: "Polao + Roast", price: 120, category: "Fast Food", foodType: "NonVeg", image: polaoRoastImg },
                { _id: "olympia-6", name: "Shada Bhat (plate)", price: 20, category: "Fast Food", foodType: "Veg", image: shadaBhatImg },
                { _id: "olympia-7", name: "Bhorta (Shutki / Aloo / 12 Mishali)", price: 10, category: "Fast Food", foodType: "Veg", image: bhortaImg },
                { _id: "olympia-8", name: "Mach", price: 50, category: "Fast Food", foodType: "NonVeg", image: machImg }
            ]
        },
        { name: "Khans Kitchen", image: khansImg },
        { name: "Brew", image: brewImg },
        { name: "Neptune", image: neptuneImg },
        { name: "CP", image: cpImg }
    ];
    
    // Map shop names to images
    const getKitchenImage = (shopName) => {
        const nameMap = {
            "Olympia Kitchen": olympiaImg,
            "Khans Kitchen": khansImg,
            "Brew": brewImg,
            "Neptune": neptuneImg,
            "CP": cpImg
        };
        return nameMap[shopName] || null;
    };
    
    // Find shop ID by name
    const getShopIdByName = (shopName) => {
        const shop = shops.find(s => s.name === shopName);
        return shop?._id || null;
    };

    // Initialize cart if user is logged in
    useGetCart();
    
    // Migrate local cart when user logs in
    useEffect(() => {
        if (userData) {
            migrateLocalCartToServer(dispatch, setCartData);
        }
    }, [userData, dispatch]);
    
    // Update local cart count
    useEffect(() => {
        const updateLocalCartCount = () => {
            if (!userData && typeof window !== 'undefined') {
                const localCart = localStorage.getItem('localCart');
                if (localCart) {
                    try {
                        const cart = JSON.parse(localCart);
                        setLocalCartCount(cart.items?.length || 0);
                    } catch (e) {
                        setLocalCartCount(0);
                    }
                } else {
                    setLocalCartCount(0);
                }
            } else {
                setLocalCartCount(cartData?.items?.length || 0);
            }
        };
        updateLocalCartCount();
        // Listen for storage changes (for same-tab updates)
        const interval = setInterval(updateLocalCartCount, 500);
        // Also listen to custom event for immediate updates
        window.addEventListener('cartUpdated', updateLocalCartCount);
        return () => {
            clearInterval(interval);
            window.removeEventListener('cartUpdated', updateLocalCartCount);
        };
    }, [userData, cartData]);

    useEffect(() => {
        const fetchShops = async () => {
            try {
                const response = await axios.get(
                    `${serverUrl}/api/shop/get-by-city/UIU Campus`,
                    { withCredentials: true }
                );
                setShops(response.data);
                dispatch(setShopsInMyCity(response.data));
            } catch (error) {
                console.error("Error fetching shops:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchShops();
    }, [dispatch]);

    const handleCartClick = async (e, shopName) => {
        e.stopPropagation(); // Prevent any parent click handlers
        
        // First try to find shop in already loaded shops
        let shopId = getShopIdByName(shopName);
        
        if (shopId) {
            navigate(`/shop/${shopId}`);
            return;
        }
        
        // If not found, try to find in shops array (case-insensitive)
        const shop = shops.find(s => 
            s.name.toLowerCase().trim() === shopName.toLowerCase().trim()
        );
        
        if (shop && shop._id) {
            navigate(`/shop/${shop._id}`);
            return;
        }
        
        // If still not found, try to fetch shops again and find the shop
        try {
            const response = await axios.get(
                `${serverUrl}/api/shop/get-by-city/UIU Campus`,
                { withCredentials: true }
            );
            const fetchedShops = response.data || [];
            const foundShop = fetchedShops.find(s => 
                s.name.toLowerCase().trim() === shopName.toLowerCase().trim()
            );
            
            if (foundShop && foundShop._id) {
                navigate(`/shop/${foundShop._id}`);
            } else {
                // Fallback: Try to navigate using shop name - ShopDetail will fetch from API
                // First check if we have fallback data with items
                const kitchenData = defaultKitchens.find(k => 
                    k.name.toLowerCase().trim() === shopName.toLowerCase().trim()
                );
                
                if (kitchenData && kitchenData.items && kitchenData.items.length > 0) {
                    // Store kitchen data temporarily for fallback
                    sessionStorage.setItem('tempKitchenData', JSON.stringify({
                        name: kitchenData.name,
                        image: kitchenData.image,
                        items: kitchenData.items,
                        address: "Ground Floor, UIU Food Court",
                        city: "UIU Campus"
                    }));
                    // Navigate using temp prefix
                    navigate(`/shop/temp-${encodeURIComponent(shopName)}`);
                } else {
                    // No fallback items, but try to navigate using shop name
                    // ShopDetail will attempt to fetch from API by name
                    navigate(`/shop/${encodeURIComponent(shopName)}`);
                }
            }
        } catch (error) {
            console.error("Error fetching shop:", error);
            // Fallback: Try to navigate using shop name - ShopDetail will fetch from API
            const kitchenData = defaultKitchens.find(k => 
                k.name.toLowerCase().trim() === shopName.toLowerCase().trim()
            );
            
            if (kitchenData && kitchenData.items && kitchenData.items.length > 0) {
                // Store kitchen data temporarily for fallback
                sessionStorage.setItem('tempKitchenData', JSON.stringify({
                    name: kitchenData.name,
                    image: kitchenData.image,
                    items: kitchenData.items,
                    address: "Ground Floor, UIU Food Court",
                    city: "UIU Campus"
                }));
                navigate(`/shop/temp-${encodeURIComponent(shopName)}`);
            } else {
                // No fallback items, but try to navigate using shop name
                // ShopDetail will attempt to fetch from API by name
                navigate(`/shop/${encodeURIComponent(shopName)}`);
            }
        }
    };

    if (loading) {
        return (
            <div className="w-full min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#ff4d2d] mb-4"></div>
                    <p className="text-gray-600 font-medium">Loading kitchens...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 flex flex-col items-center overflow-y-auto pb-12">
            {/* Header */}
            <div className="w-full bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 md:px-6 h-20 flex items-center justify-between">
                    <h1 
                        className="text-3xl md:text-4xl font-extrabold cursor-pointer"
                        onClick={() => navigate("/")}
                    >
                        <span className="bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] bg-clip-text text-transparent">Uni</span><span className="text-gray-900">Can</span>
                    </h1>
                    <div className="flex items-center gap-4">
                        <div 
                            className="relative cursor-pointer group" 
                            onClick={() => {
                                if (userData) {
                                    navigate("/checkout");
                                } else {
                                    const localCart = localStorage.getItem('localCart');
                                    if (localCart) {
                                        const cart = JSON.parse(localCart);
                                        if (cart.items?.length > 0) {
                                            navigate("/signin");
                                        }
                                    }
                                }
                            }}
                        >
                            <FaShoppingCart size={26} className="text-[#ff4d2d] group-hover:scale-110 transition-transform duration-300" />
                            {localCartCount > 0 && (
                                <span className="absolute -right-2 -top-2 bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shadow-lg animate-bounce">
                                    {localCartCount}
                                </span>
                            )}
                        </div>
                        {userData ? (
                            <button
                                onClick={() => navigate("/")}
                                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                            >
                                Dashboard
                            </button>
                        ) : (
                            <button
                                onClick={() => navigate("/signin")}
                                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 flex items-center gap-2"
                            >
                                <FaSignInAlt />
                                <span>Login to Order</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Hero Section */}
            <div className="w-full max-w-7xl mt-8 mb-12 px-4 md:px-6">
                <div className="text-center mb-8 animate-fade-in">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-3">
                        Welcome to <span className="text-gradient">UIU Food Court</span>
                    </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-4">
                        Discover delicious food from our amazing kitchens. Browse, select, and order your favorite meals!
                    </p>
                    {!userData && (
                        <p className="text-sm text-gray-500">
                            <span className="font-semibold text-[#ff4d2d]">Login required</span> to place orders
                        </p>
                    )}
                </div>

                {/* Kitchens Section */}
                <div>
                    <div className="flex items-center gap-3 mb-8">
                        <div className="h-1 w-12 bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] rounded-full"></div>
                        <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                            Our Kitchens
                        </h2>
                    </div>
                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                            {defaultKitchens.map((kitchen) => (
                                <div 
                                    key={kitchen.name} 
                                    className="relative group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 bg-white opacity-75"
                                >
                                    <div className="relative w-full h-64 md:h-80 overflow-hidden">
                                        <img 
                                            src={kitchen.image} 
                                            alt={kitchen.name}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                                        
                                        {/* Kitchen Name Overlay */}
                                        <div className="absolute bottom-0 left-0 right-0 p-4">
                                            <h3 className="text-white font-bold text-xl md:text-2xl drop-shadow-lg">
                                                {kitchen.name}
                                            </h3>
                                        </div>
                                        
                                        {/* Cart Button */}
                                        <button
                                            disabled
                                            className="absolute top-4 right-4 bg-gray-400 text-white p-3 rounded-full shadow-xl cursor-not-allowed opacity-50"
                                            aria-label={`Loading ${kitchen.name} menu`}
                                        >
                                            <FaShoppingCart size={20} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                            {defaultKitchens.map((kitchen) => {
                                const shopId = getShopIdByName(kitchen.name);
                                const isAvailable = shopId !== null;
                                
                                return (
                                    <div 
                                        key={kitchen.name} 
                                        className="relative group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 bg-white"
                                    >
                                        <div className="relative w-full h-64 md:h-80 overflow-hidden">
                                            <img 
                                                src={kitchen.image} 
                                                alt={kitchen.name}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                                            
                                            {/* Kitchen Name Overlay */}
                                            <div className="absolute bottom-0 left-0 right-0 p-4">
                                                <h3 className="text-white font-bold text-xl md:text-2xl drop-shadow-lg">
                                                    {kitchen.name}
                                                </h3>
                                            </div>
                                            
                                            {/* Cart Button - Always enabled, will fetch shop if needed */}
                                            <button
                                                onClick={(e) => handleCartClick(e, kitchen.name)}
                                                className="absolute top-4 right-4 bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] text-white p-3 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 z-10 group-hover:bg-white group-hover:text-[#ff4d2d] cursor-pointer"
                                                aria-label={`View ${kitchen.name} menu`}
                                            >
                                                <FaShoppingCart size={20} />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Landing;
