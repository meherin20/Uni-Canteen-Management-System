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
import chowmeinImg from "../assets/chowmein.png";
import shormaImg from "../assets/shorma.png";
import pizzaImg from "../assets/pizza.png";
import burgerImg from "../assets/burger.png";
import sandwichImg from "../assets/sandwich.png";
import chickenRollImg from "../assets/chickenroll.png";
import pattiesImg from "../assets/patties.png";
import singaraImg from "../assets/shingara.png";
import { getItemImage } from "../utils/imageMapper";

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
        { 
            name: "Khans Kitchen", 
            image: khansImg,
            items: [
                { _id: "khans-1", name: "Patties", price: 50, category: "Snacks", foodType: "Veg", image: pattiesImg },
                { _id: "khans-2", name: "Chicken Roll", price: 30, category: "Fast Food", foodType: "NonVeg", image: chickenRollImg },
                { _id: "khans-3", name: "Sandwich", price: 45, category: "Sandwiches", foodType: "Veg", image: sandwichImg },
                { _id: "khans-4", name: "Burger", price: 50, category: "Burgers", foodType: "NonVeg", image: burgerImg },
                { _id: "khans-5", name: "Pizza", price: 50, category: "Fast Food", foodType: "Veg", image: pizzaImg },
                { _id: "khans-6", name: "Shorma", price: 70, category: "Fast Food", foodType: "NonVeg", image: shormaImg },
                { _id: "khans-7", name: "Chawmein", price: 40, category: "Chinese", foodType: "Veg", image: chowmeinImg }
            ]
        },
        { 
            name: "Brew", 
            image: brewImg,
            items: [
                { _id: "brew-1", name: "Black Coffee", price: 25, category: "Drinks", foodType: "Veg" },
                { _id: "brew-2", name: "Latte", price: 40, category: "Drinks", foodType: "Veg" },
                { _id: "brew-3", name: "Choco Mello", price: 50, category: "Drinks", foodType: "Veg" },
                { _id: "brew-4", name: "Brownie", price: 40, category: "Desserts", foodType: "Veg" }
            ]
        },
        { 
            name: "Neptune", 
            image: neptuneImg,
            items: [
                { _id: "neptune-1", name: "Singara", price: 10, category: "Snacks", foodType: "Veg", image: getItemImage("Singara", null) },
                { _id: "neptune-2", name: "Porota", price: 20, category: "Snacks", foodType: "Veg", image: getItemImage("Porota", null) },
                { _id: "neptune-3", name: "Dal Bhaji", price: 20, category: "Snacks", foodType: "Veg", image: getItemImage("Dal Bhaji", null) },
                { _id: "neptune-4", name: "Jilapi", price: 10, category: "Desserts", foodType: "Veg", image: getItemImage("Jilapi", null) },
                { _id: "neptune-5", name: "Lemon Cha", price: 10, category: "Drinks", foodType: "Veg", image: getItemImage("Lemon Cha", null) },
                { _id: "neptune-6", name: "Dudh Cha", price: 10, category: "Drinks", foodType: "Veg", image: getItemImage("Dudh Cha", null) }
            ]
        },
        { 
            name: "CP", 
            image: cpImg,
            items: [
                { _id: "cp-1", name: "Chicken Ball", price: 30, category: "Fast Food", foodType: "NonVeg" },
                { _id: "cp-2", name: "Burger", price: 150, category: "Burgers", foodType: "NonVeg" },
                { _id: "cp-3", name: "Chicken Nuggets", price: 40, category: "Fast Food", foodType: "NonVeg" },
                { _id: "cp-4", name: "Chicken Lollipop", price: 50, category: "Fast Food", foodType: "NonVeg" },
                { _id: "cp-5", name: "Chicken Fry", price: 80, category: "Fast Food", foodType: "NonVeg" }
            ]
        }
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
    
    // Update local cart count - optimized: removed frequent polling, use events only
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
        // Only listen to custom events for immediate updates (removed 500ms interval)
        window.addEventListener('cartUpdated', updateLocalCartCount);
        // Also listen to storage events for cross-tab updates
        window.addEventListener('storage', updateLocalCartCount);
        return () => {
            window.removeEventListener('cartUpdated', updateLocalCartCount);
            window.removeEventListener('storage', updateLocalCartCount);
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
        <div className="w-full min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 flex flex-col items-center overflow-y-auto pb-12 relative">
            {/* Header */}
            <div className="w-full bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm sticky top-0 z-50 animate-fade-in">
                <div className="max-w-7xl mx-auto px-4 md:px-6 h-20 flex items-center justify-between">
                    <h1 
                        className="text-3xl md:text-4xl font-extrabold cursor-pointer transform hover:scale-105 transition-transform duration-300"
                        onClick={() => navigate("/")}
                        style={{ animation: 'slideInLeft 0.6s ease-out' }}
                    >
                        <span className="bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] bg-clip-text text-transparent animate-gradient">Uni</span><span className="text-gray-900">Can</span>
                    </h1>
                    <div className="flex items-center gap-4" style={{ animation: 'slideInRight 0.6s ease-out' }}>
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
                            <FaShoppingCart size={26} className="text-[#ff4d2d] group-hover:scale-125 group-hover:rotate-12 transition-all duration-500" />
                            {localCartCount > 0 && (
                                <span className="absolute -right-2 -top-2 bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shadow-lg animate-bounce animate-glow">
                                    {localCartCount}
                                </span>
                            )}
                        </div>
                        {userData ? (
                            <button
                                onClick={() => navigate("/")}
                                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] text-white font-semibold shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-110 hover:-translate-y-1 animate-gradient"
                            >
                                Dashboard
                            </button>
                        ) : (
                            <button
                                onClick={() => navigate("/signin")}
                                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] text-white font-semibold shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-110 hover:-translate-y-1 flex items-center gap-2 animate-gradient group"
                            >
                                <FaSignInAlt className="group-hover:rotate-12 transition-transform duration-500" />
                                <span>Login to Order</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Animated Background Elements */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
                <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-r from-[#ff4d2d]/10 to-[#ff6b4d]/10 rounded-full blur-3xl animate-float"></div>
                <div className="absolute top-40 right-20 w-96 h-96 bg-gradient-to-r from-[#ff6b4d]/10 to-[#ff4d2d]/10 rounded-full blur-3xl animate-float-reverse" style={{ animationDelay: '1s' }}></div>
                <div className="absolute bottom-20 left-1/4 w-80 h-80 bg-gradient-to-r from-[#ff4d2d]/5 to-[#ff6b4d]/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
            </div>

            {/* Hero Section */}
            <div className="w-full max-w-7xl mt-8 mb-12 px-4 md:px-6 relative z-10">
                <div className="text-center mb-8">
                    <h1 
                        className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-3"
                        style={{
                            animation: 'fadeInUp 0.8s ease-out'
                        }}
                    >
                        Welcome to <span className="text-gradient animate-gradient bg-gradient-to-r from-[#ff4d2d] via-[#ff6b4d] to-[#ff4d2d] bg-clip-text text-transparent">UIU Food Court</span>
                    </h1>
                    <p 
                        className="text-lg text-gray-600 max-w-2xl mx-auto mb-4"
                        style={{
                            animation: 'fadeInUp 0.8s ease-out 0.2s both'
                        }}
                    >
                        Discover delicious food from our amazing kitchens. Browse, select, and order your favorite meals!
                    </p>
                    {!userData && (
                        <p 
                            className="text-sm text-gray-500"
                            style={{
                                animation: 'fadeInUp 0.8s ease-out 0.4s both'
                            }}
                        >
                            <span className="font-semibold text-[#ff4d2d] animate-pulse">Login required</span> to place orders
                        </p>
                    )}
                </div>

                {/* Kitchens Section */}
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-8" style={{ animation: 'slideInLeft 0.8s ease-out 0.6s both' }}>
                        <div className="h-1 w-12 bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] rounded-full animate-glow"></div>
                        <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                            Our Kitchens
                        </h2>
                    </div>
                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                            {defaultKitchens.map((kitchen, index) => (
                                <div 
                                    key={kitchen.name} 
                                    className="relative group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 bg-white opacity-75 animate-pulse"
                                    style={{
                                        animationDelay: `${index * 100}ms`,
                                        animation: 'fadeInUp 0.6s ease-out forwards'
                                    }}
                                >
                                    <div className="relative w-full overflow-hidden bg-gray-100">
                                        <img 
                                            src={kitchen.image} 
                                            alt={kitchen.name}
                                            className="w-full h-auto object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                                            style={{ display: 'block' }}
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                        
                                        {/* Kitchen Name Overlay */}
                                        <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-0 group-hover:translate-y-0 transition-transform duration-300">
                                            <h3 className="text-white font-bold text-xl md:text-2xl drop-shadow-lg">
                                                {kitchen.name}
                                            </h3>
                                        </div>
                                        
                                        {/* Cart Button */}
                                        <button
                                            disabled
                                            className="absolute top-4 right-4 bg-gray-400 text-white p-3 rounded-full shadow-xl cursor-not-allowed opacity-50 transform scale-100 group-hover:scale-110 transition-transform duration-300"
                                            aria-label={`Loading ${kitchen.name} menu`}
                                        >
                                            <FaShoppingCart size={20} />
                                        </button>
                                    </div>
                                    
                                    {/* Footer Bar */}
                                    <div className="bg-gray-800 px-4 py-3">
                                        <p className="text-white text-sm font-medium text-center">{kitchen.name}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                            {defaultKitchens.map((kitchen, index) => {
                                const shopId = getShopIdByName(kitchen.name);
                                const isAvailable = shopId !== null;
                                
                                return (
                                    <div 
                                        key={kitchen.name} 
                                        className="relative group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-700 bg-white transform hover:-translate-y-3 hover:scale-[1.02]"
                                        style={{
                                            animation: `fadeInUp 0.8s ease-out ${index * 150}ms both`,
                                            perspective: '1000px'
                                        }}
                                        onMouseMove={(e) => {
                                            const card = e.currentTarget;
                                            const rect = card.getBoundingClientRect();
                                            const x = e.clientX - rect.left;
                                            const y = e.clientY - rect.top;
                                            const centerX = rect.width / 2;
                                            const centerY = rect.height / 2;
                                            const rotateX = (y - centerY) / 20;
                                            const rotateY = (centerX - x) / 20;
                                            
                                            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-12px) scale(1.02)`;
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0) scale(1)';
                                        }}
                                    >
                                        {/* Shimmer Effect */}
                                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-shimmer pointer-events-none z-20"></div>
                                        
                                        {/* Glow Effect */}
                                        <div className="absolute -inset-1 bg-gradient-to-r from-[#ff4d2d] via-[#ff6b4d] to-[#ff4d2d] rounded-2xl opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-500 animate-gradient"></div>
                                        
                                        <div className="relative w-full overflow-hidden bg-gray-100">
                                            <img 
                                                src={kitchen.image} 
                                                alt={kitchen.name}
                                                className="w-full h-auto object-cover group-hover:scale-125 transition-transform duration-1000 ease-out"
                                                style={{ display: 'block' }}
                                                onLoad={(e) => {
                                                    e.target.style.opacity = '1';
                                                }}
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                                            
                                            {/* Kitchen Name Overlay */}
                                            <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-0 group-hover:translate-y-0 transition-all duration-500">
                                                <h3 className="text-white font-bold text-xl md:text-2xl drop-shadow-2xl transform group-hover:scale-110 group-hover:translate-y-[-5px] transition-all duration-500">
                                                    {kitchen.name}
                                                </h3>
                                            </div>
                                            
                                            {/* Cart Button - Always enabled, will fetch shop if needed */}
                                            <button
                                                onClick={(e) => handleCartClick(e, kitchen.name)}
                                                className="absolute top-4 right-4 bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] text-white p-3 rounded-full shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-125 z-10 group-hover:bg-white group-hover:text-[#ff4d2d] cursor-pointer transform rotate-0 group-hover:rotate-[15deg] group-hover:animate-glow"
                                                aria-label={`View ${kitchen.name} menu`}
                                                style={{
                                                    transition: 'all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)'
                                                }}
                                            >
                                                <FaShoppingCart size={20} className="transition-transform duration-500 group-hover:scale-125 group-hover:rotate-12" />
                                            </button>
                                        </div>
                                        
                                        {/* Footer Bar */}
                                        <div className="bg-gray-800 px-4 py-3 transform translate-y-0 group-hover:bg-gradient-to-r group-hover:from-[#ff4d2d] group-hover:to-[#ff6b4d] transition-all duration-700 relative overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                                            <p className="text-white text-sm font-medium text-center transform group-hover:scale-110 transition-transform duration-500 relative z-10">{kitchen.name}</p>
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
