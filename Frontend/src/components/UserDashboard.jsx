import React, { useEffect, useState } from "react";
import Nav from "./Nav.jsx";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import useGetAllShops from "../hooks/useGetAllShops";
import useGetCart from "../hooks/useGetCart";
import { FaShoppingCart } from "react-icons/fa";
import axios from "axios";
import { serverUrl } from "../App";
// Import kitchen images
import olympiaImg from "../assets/olympia.png";
import khansImg from "../assets/khanspic.png";
import brewImg from "../assets/brew.png";
import neptuneImg from "../assets/neptune.png";
import cpImg from "../assets/cp.png";
// Import item images for Olympia Kitchen
import friedRiceImg from "../assets/friedrice.png";
import khichuriDimImg from "../assets/Egg-Khichuri.png";
import khichuriMurgiImg from "../assets/khichurimurgi.png";
import teheriImg from "../assets/teheri.png";
import polaoRoastImg from "../assets/polao-roast.png";
import shadaBhatImg from "../assets/shadabhaat.png";
import bhortaImg from "../assets/bhortas.jpeg";
import machImg from "../assets/mach.png";

function UserDashboard() { 
    useGetAllShops();
    useGetCart();
    const navigate = useNavigate();
    const { shopsInMyCity } = useSelector((state) => state.user);
    const [shops, setShops] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Hardcoded kitchen data with menu items - fallback if shops not in database
    const defaultKitchens = [
        { 
            name: "Olympia Kitchen", 
            image: olympiaImg,
            items: [
                { _id: "olympia-1", name: "Fried Rice + Chicken Curry", price: 120, category: "Fast Food", foodType: "NonVeg" },
                { _id: "olympia-2", name: "Khichuri + Dim", price: 60, category: "Fast Food", foodType: "Veg" },
                { _id: "olympia-3", name: "Khichuri + Murgi", price: 90, category: "Fast Food", foodType: "NonVeg" },
                { _id: "olympia-4", name: "Teheri", price: 120, category: "Fast Food", foodType: "NonVeg" },
                { _id: "olympia-5", name: "Polao + Roast", price: 120, category: "Fast Food", foodType: "NonVeg" },
                { _id: "olympia-6", name: "Shada Bhat (plate)", price: 20, category: "Fast Food", foodType: "Veg" },
                { _id: "olympia-7", name: "Bhorta (Shutki / Aloo / 12 Mishali)", price: 10, category: "Fast Food", foodType: "Veg" },
                { _id: "olympia-8", name: "Mach", price: 50, category: "Fast Food", foodType: "NonVeg" }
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

  useEffect(() => {
        const fetchShops = async () => {
            try {
                const response = await axios.get(
                    `${serverUrl}/api/shop/get-by-city/UIU Campus`,
                    { withCredentials: true }
                );
                setShops(response.data || []);
            } catch (error) {
                console.error("Error fetching shops:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchShops();
    }, []);
    
    const handleCartClick = async (e, shopName) => {
        e.stopPropagation();
        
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
                // Fallback: Use hardcoded menu data and navigate with shop name
                // Store the kitchen data in sessionStorage for ShopDetail to use
                const kitchenData = defaultKitchens.find(k => 
                    k.name.toLowerCase().trim() === shopName.toLowerCase().trim()
                );
                
                if (kitchenData && kitchenData.items) {
                    // Store kitchen data temporarily
                    sessionStorage.setItem('tempKitchenData', JSON.stringify({
                        name: kitchenData.name,
                        image: kitchenData.image,
                        items: kitchenData.items,
                        address: "Ground Floor, UIU Food Court",
                        city: "UIU Campus"
                    }));
                    // Navigate using shop name as ID (ShopDetail will handle it)
                    navigate(`/shop/temp-${encodeURIComponent(shopName)}`);
                } else {
                    console.error(`Shop "${shopName}" not found in database and no fallback data available.`);
                }
            }
        } catch (error) {
            console.error("Error fetching shop:", error);
            // Fallback: Use hardcoded menu data
            const kitchenData = defaultKitchens.find(k => 
                k.name.toLowerCase().trim() === shopName.toLowerCase().trim()
            );
            
            if (kitchenData && kitchenData.items) {
                sessionStorage.setItem('tempKitchenData', JSON.stringify({
                    name: kitchenData.name,
                    image: kitchenData.image,
                    items: kitchenData.items,
                    address: "Ground Floor, UIU Food Court",
                    city: "UIU Campus"
                }));
                navigate(`/shop/temp-${encodeURIComponent(shopName)}`);
            }
        }
    };

  return (
        <div className="w-full min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 flex flex-col items-center overflow-y-auto pb-12">
      <Nav />
            
            {/* Hero Section */}
            <div className="w-full max-w-7xl mt-8 mb-12 px-4 md:px-6">
                <div className="text-center mb-8 animate-fade-in">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-3">
                        Discover <span className="text-gradient">Delicious Food</span>
        </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Order from your favorite kitchens at UIU Food Court. Fresh, fast, and delivered to your door.
                    </p>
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

export default UserDashboard;
