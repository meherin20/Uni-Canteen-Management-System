import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { serverUrl } from "../App";
import ItemCard from "../components/ItemCard";
import Nav from "../components/Nav";
import { IoIosArrowRoundBack } from "react-icons/io";
import { ClipLoader } from "react-spinners";
import { FaUtensils, FaMapMarkerAlt, FaShoppingCart } from "react-icons/fa";
import { getShopImage, mapItemsWithImages } from "../utils/imageMapper";

const ShopDetail = React.memo(function ShopDetail() {
    const { shopId } = useParams();
    const navigate = useNavigate();
    const { userData } = useSelector((state) => state.user);
    const { cartData } = useSelector((state) => state.cart);
    const [shop, setShop] = useState(null);
    const [loading, setLoading] = useState(true);
    const [localCartCount, setLocalCartCount] = useState(0);
    
    // Memoize shop image to avoid recalculation
    const shopImage = useMemo(() => shop ? getShopImage(shop.name) : null, [shop]);
    
    // Update local cart count - optimized: removed frequent polling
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
        // Only listen to events (removed 500ms interval)
        window.addEventListener('cartUpdated', updateLocalCartCount);
        window.addEventListener('storage', updateLocalCartCount);
        return () => {
            window.removeEventListener('cartUpdated', updateLocalCartCount);
            window.removeEventListener('storage', updateLocalCartCount);
        };
    }, [userData, cartData]);

    useEffect(() => {
        const fetchShop = async () => {
            try {
                // Decode shopId in case it's URL encoded
                const decodedShopId = decodeURIComponent(shopId);
                
                // Check if this is a temporary shop (fallback for shops not in database)
                if (shopId.startsWith('temp-')) {
                    const shopName = decodedShopId.replace('temp-', '');
                    const tempKitchenData = sessionStorage.getItem('tempKitchenData');
                    
                    if (tempKitchenData) {
                        try {
                            const kitchenData = JSON.parse(tempKitchenData);
                            // Verify it's the correct kitchen
                            if (kitchenData.name.toLowerCase().trim() === shopName.toLowerCase().trim()) {
                                // Replace item images with custom images using utility
                                const itemsWithCustomImages = mapItemsWithImages(kitchenData.items || []);
                                setShop({
                                    _id: shopId,
                                    name: kitchenData.name,
                                    image: kitchenData.image,
                                    address: kitchenData.address || "Ground Floor, UIU Food Court",
                                    city: kitchenData.city || "UIU Campus",
                                    state: "Dhaka",
                                    items: itemsWithCustomImages
                                });
                                setLoading(false);
                                return;
                            }
                        } catch (e) {
                            console.error("Error parsing temp kitchen data:", e);
                        }
                    }
                    // If temp data not found, try to fetch from API
                }
                
                // Fetch shop details with items from API
                // This will trigger backend seeding if shops don't exist
                const response = await axios.get(
                    `${serverUrl}/api/shop/get-by-city/UIU Campus`,
                    { withCredentials: true }
                );
                
                if (!response.data || !Array.isArray(response.data)) {
                    console.error("Invalid response data from API");
                    throw new Error("Invalid response from server");
                }
                
                // First try to find by MongoDB ID
                let foundShop = response.data.find(s => s._id === shopId || s._id === decodedShopId);
                
                // If not found by ID, try to find by name (case-insensitive)
                if (!foundShop) {
                    foundShop = response.data.find(s => 
                        s.name.toLowerCase().trim() === decodedShopId.toLowerCase().trim()
                    );
                }
                
                if (foundShop) {
                    console.log(`Found shop: ${foundShop.name} with ID: ${foundShop._id}`);
                    // Fetch items for this shop
                    const itemsResponse = await axios.get(
                        `${serverUrl}/api/item/shop/${foundShop._id}`,
                        { withCredentials: true }
                    );
                    
                    if (!itemsResponse.data || !Array.isArray(itemsResponse.data)) {
                        console.error("Invalid items response data");
                        throw new Error("Invalid items response from server");
                    }
                    
                    console.log(`Found ${itemsResponse.data.length} items for ${foundShop.name}`);
                    
                    // If no items found, try to use defaultKitchens fallback for known shops
                    let itemsToDisplay = itemsResponse.data;
                    if (itemsToDisplay.length === 0) {
                        // Check if this is a known shop that should have default items
                        const defaultKitchens = [
                            {
                                name: "Olympia Kitchen",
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
                            {
                                name: "Khans Kitchen",
                                items: [
                                    { _id: "khans-1", name: "Patties", price: 50, category: "Snacks", foodType: "Veg" },
                                    { _id: "khans-2", name: "Chicken Roll", price: 30, category: "Fast Food", foodType: "NonVeg" },
                                    { _id: "khans-3", name: "Sandwich", price: 45, category: "Sandwiches", foodType: "Veg" },
                                    { _id: "khans-4", name: "Burger", price: 50, category: "Burgers", foodType: "NonVeg" },
                                    { _id: "khans-5", name: "Pizza", price: 50, category: "Fast Food", foodType: "Veg" },
                                    { _id: "khans-6", name: "Shorma", price: 70, category: "Fast Food", foodType: "NonVeg" },
                                    { _id: "khans-7", name: "Chawmein", price: 40, category: "Chinese", foodType: "Veg" }
                                ]
                            },
                            {
                                name: "Brew",
                                items: [
                                    { _id: "brew-1", name: "Black Coffee", price: 25, category: "Drinks", foodType: "Veg" },
                                    { _id: "brew-2", name: "Latte", price: 40, category: "Drinks", foodType: "Veg" },
                                    { _id: "brew-3", name: "Choco Mello", price: 50, category: "Drinks", foodType: "Veg" },
                                    { _id: "brew-4", name: "Brownie", price: 40, category: "Desserts", foodType: "Veg" }
                                ]
                            },
                            {
                                name: "Neptune",
                                items: [
                                    { _id: "neptune-1", name: "Singara", price: 10, category: "Snacks", foodType: "Veg" },
                                    { _id: "neptune-2", name: "Porota", price: 20, category: "Snacks", foodType: "Veg" },
                                    { _id: "neptune-3", name: "Dal Bhaji", price: 20, category: "Snacks", foodType: "Veg" },
                                    { _id: "neptune-4", name: "Jilapi", price: 10, category: "Desserts", foodType: "Veg" },
                                    { _id: "neptune-5", name: "Lemon Cha", price: 10, category: "Drinks", foodType: "Veg" },
                                    { _id: "neptune-6", name: "Dudh Cha", price: 10, category: "Drinks", foodType: "Veg" }
                                ]
                            },
                            {
                                name: "CP",
                                items: [
                                    { _id: "cp-1", name: "Chicken Ball", price: 30, category: "Fast Food", foodType: "NonVeg" },
                                    { _id: "cp-2", name: "Burger", price: 150, category: "Burgers", foodType: "NonVeg" },
                                    { _id: "cp-3", name: "Chicken Nuggets", price: 40, category: "Fast Food", foodType: "NonVeg" },
                                    { _id: "cp-4", name: "Chicken Lollipop", price: 50, category: "Fast Food", foodType: "NonVeg" },
                                    { _id: "cp-5", name: "Chicken Fry", price: 80, category: "Fast Food", foodType: "NonVeg" }
                                ]
                            }
                        ];
                        const defaultKitchen = defaultKitchens.find(k => 
                            k.name.toLowerCase().trim() === foundShop.name.toLowerCase().trim()
                        );
                        if (defaultKitchen && defaultKitchen.items) {
                            itemsToDisplay = defaultKitchen.items;
                            console.log(`Using default items for ${foundShop.name}`);
                        }
                    }
                    
                    // Remove duplicates based on item name (case-insensitive)
                    const uniqueItems = itemsToDisplay.filter((item, index, self) =>
                        index === self.findIndex((t) => 
                            t.name?.toLowerCase().trim() === item.name?.toLowerCase().trim()
                        )
                    );
                    
                    // Replace item images with custom images using utility
                    const itemsWithCustomImages = mapItemsWithImages(uniqueItems);
                    // Use proper kitchen image instead of placeholder
                    const shopImage = getShopImage(foundShop.name) || foundShop.image;
                    setShop({ ...foundShop, image: shopImage, items: itemsWithCustomImages });
                    setLoading(false);
                } else {
                    // Shop not found by ID or name - log for debugging
                    console.warn(`Shop not found. Looking for: "${decodedShopId}". Available shops:`, 
                        response.data.map(s => s.name));
                    
                    // Try one more time with the decoded shopId (redundant but safe)
                    const shopByName = response.data.find(s => 
                        s.name.toLowerCase().trim() === decodedShopId.toLowerCase().trim()
                    );
                    if (shopByName) {
                        console.log(`Found shop by name on second try: ${shopByName.name}`);
                        const itemsResponse = await axios.get(
                            `${serverUrl}/api/item/shop/${shopByName._id}`,
                            { withCredentials: true }
                        );
                        
                        if (!itemsResponse.data || !Array.isArray(itemsResponse.data)) {
                            console.error("Invalid items response data");
                            throw new Error("Invalid items response from server");
                        }
                        
                        console.log(`Found ${itemsResponse.data.length} items for ${shopByName.name}`);
                        
                        // If no items found, try to use defaultKitchens fallback for known shops
                        let itemsToDisplay = itemsResponse.data;
                        if (itemsToDisplay.length === 0) {
                            // Check if this is a known shop that should have default items
                            const defaultKitchens = [
                                {
                                    name: "Olympia Kitchen",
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
                                {
                                    name: "Khans Kitchen",
                                    items: [
                                        { _id: "khans-1", name: "Patties", price: 50, category: "Snacks", foodType: "Veg" },
                                        { _id: "khans-2", name: "Chicken Roll", price: 30, category: "Fast Food", foodType: "NonVeg" },
                                        { _id: "khans-3", name: "Sandwich", price: 45, category: "Sandwiches", foodType: "Veg" },
                                        { _id: "khans-4", name: "Burger", price: 50, category: "Burgers", foodType: "NonVeg" },
                                        { _id: "khans-5", name: "Pizza", price: 50, category: "Fast Food", foodType: "Veg" },
                                        { _id: "khans-6", name: "Shorma", price: 70, category: "Fast Food", foodType: "NonVeg" },
                                        { _id: "khans-7", name: "Chawmein", price: 40, category: "Chinese", foodType: "Veg" }
                                    ]
                                },
                                {
                                    name: "Brew",
                                    items: [
                                        { _id: "brew-1", name: "Black Coffee", price: 25, category: "Drinks", foodType: "Veg" },
                                        { _id: "brew-2", name: "Latte", price: 40, category: "Drinks", foodType: "Veg" },
                                        { _id: "brew-3", name: "Choco Mello", price: 50, category: "Drinks", foodType: "Veg" },
                                        { _id: "brew-4", name: "Brownie", price: 40, category: "Desserts", foodType: "Veg" }
                                    ]
                                },
                                {
                                    name: "Neptune",
                                    items: [
                                        { _id: "neptune-1", name: "Singara", price: 10, category: "Snacks", foodType: "Veg" },
                                        { _id: "neptune-2", name: "Porota", price: 20, category: "Snacks", foodType: "Veg" },
                                        { _id: "neptune-3", name: "Dal Bhaji", price: 20, category: "Snacks", foodType: "Veg" },
                                        { _id: "neptune-4", name: "Jilapi", price: 10, category: "Desserts", foodType: "Veg" },
                                        { _id: "neptune-5", name: "Lemon Cha", price: 10, category: "Drinks", foodType: "Veg" },
                                        { _id: "neptune-6", name: "Dudh Cha", price: 10, category: "Drinks", foodType: "Veg" }
                                    ]
                                },
                                {
                                    name: "CP",
                                    items: [
                                        { _id: "cp-1", name: "Chicken Ball", price: 30, category: "Fast Food", foodType: "NonVeg" },
                                        { _id: "cp-2", name: "Burger", price: 150, category: "Burgers", foodType: "NonVeg" },
                                        { _id: "cp-3", name: "Chicken Nuggets", price: 40, category: "Fast Food", foodType: "NonVeg" },
                                        { _id: "cp-4", name: "Chicken Lollipop", price: 50, category: "Fast Food", foodType: "NonVeg" },
                                        { _id: "cp-5", name: "Chicken Fry", price: 80, category: "Fast Food", foodType: "NonVeg" }
                                    ]
                                }
                            ];
                            const defaultKitchen = defaultKitchens.find(k => 
                                k.name.toLowerCase().trim() === shopByName.name.toLowerCase().trim()
                            );
                            if (defaultKitchen && defaultKitchen.items) {
                                itemsToDisplay = defaultKitchen.items;
                                console.log(`Using default items for ${shopByName.name}`);
                            }
                        }
                        
                        // Remove duplicates based on item name (case-insensitive)
                        const uniqueItems = itemsToDisplay.filter((item, index, self) =>
                            index === self.findIndex((t) => 
                                t.name?.toLowerCase().trim() === item.name?.toLowerCase().trim()
                            )
                        );
                        
                        // Replace item images with custom images using utility
                        const itemsWithCustomImages = mapItemsWithImages(uniqueItems);
                        // Use proper kitchen image instead of placeholder
                        const shopImage = getShopImage(shopByName.name) || shopByName.image;
                        setShop({ ...shopByName, image: shopImage, items: itemsWithCustomImages });
                        setLoading(false);
                    } else {
                        // Shop not found by ID or name - navigate back to landing
                        console.warn(`Shop "${decodedShopId}" not found in database. Redirecting to landing page.`);
                        navigate("/landing");
                    }
                }
            } catch (error) {
                console.error("Error fetching shop:", error);
                console.error("Error details:", error.response?.data || error.message);
                
                // Try fallback to temp data
                if (shopId.startsWith('temp-')) {
                    const tempKitchenData = sessionStorage.getItem('tempKitchenData');
                    if (tempKitchenData) {
                        try {
                            const kitchenData = JSON.parse(tempKitchenData);
                            // Remove duplicates based on item name (case-insensitive)
                            const uniqueItems = (kitchenData.items || []).filter((item, index, self) =>
                                index === self.findIndex((t) => 
                                    t.name?.toLowerCase().trim() === item.name?.toLowerCase().trim()
                                )
                            );
                            // Replace item images with custom images using utility
                            const itemsWithCustomImages = mapItemsWithImages(uniqueItems);
                            setShop({
                                _id: shopId,
                                name: kitchenData.name,
                                image: kitchenData.image,
                                address: kitchenData.address || "Ground Floor, UIU Food Court",
                                city: kitchenData.city || "UIU Campus",
                                state: "Dhaka",
                                items: itemsWithCustomImages
                            });
                            setLoading(false);
                            return;
                        } catch (e) {
                            console.error("Error parsing temp kitchen data:", e);
                        }
                    }
                }
                navigate("/landing");
            } finally {
                setLoading(false);
            }
        };

        fetchShop();
    }, [shopId, navigate]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 flex items-center justify-center">
                <ClipLoader size={50} color="#ff4d2d" />
            </div>
        );
    }

    if (!shop) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50">
            {userData ? (
                <Nav />
            ) : (
                <div className="w-full bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm sticky top-0 z-50">
                    <div className="max-w-7xl mx-auto px-4 md:px-6 h-20 flex items-center justify-between">
                        <h1 
                            className="text-3xl md:text-4xl font-extrabold cursor-pointer"
                            onClick={() => navigate("/landing")}
                        >
                            <span className="bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] bg-clip-text text-transparent">Uni</span><span className="text-gray-900">Can</span>
                        </h1>
                        <div className="flex items-center gap-4">
                            {/* Cart Icon */}
                            <div 
                                className="relative cursor-pointer group" 
                                onClick={() => {
                                    const localCart = localStorage.getItem('localCart');
                                    if (localCart) {
                                        const cart = JSON.parse(localCart);
                                        if (cart.items?.length > 0) {
                                            navigate("/signin");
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
                            <button
                                onClick={() => navigate("/signin")}
                                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                            >
                                Login to Order
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <div className={`${userData ? 'pt-28' : 'pt-8'} pb-12 px-4 max-w-7xl mx-auto`}>
                <button
                    onClick={() => navigate(userData ? "/" : "/landing")}
                    className="mb-6 flex items-center gap-2 text-[#ff4d2d] hover:text-[#ff6b4d] transition-colors font-semibold"
                >
                    <IoIosArrowRoundBack size={24} />
                    <span>Back to Kitchens</span>
                </button>

                {/* Shop Header */}
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-8 border border-gray-100">
                    <div className="relative h-80 overflow-hidden bg-gray-100">
                        <img
                            src={shopImage || shop.image}
                            alt={shop.name}
                            className="w-full h-full object-contain"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
                        <div className="absolute bottom-0 left-0 right-0 p-8">
                            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-3 drop-shadow-lg">
                                {shop.name}
                            </h1>
                            <div className="flex items-center gap-4 text-white/90">
                                <div className="flex items-center gap-2">
                                    <FaMapMarkerAlt />
                                    <span className="font-medium">{shop.address}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <FaUtensils />
                                    <span className="font-medium">{shop.items?.length || 0} items</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Menu Section */}
                <div>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-1 w-12 bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] rounded-full"></div>
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                            Menu Items
                        </h2>
                    </div>
                    {shop.items && shop.items.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {shop.items.map((item) => (
                                <ItemCard key={item._id} item={item} shopName={shop.name} />
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-3xl shadow-lg p-16 text-center border border-gray-100">
                            <FaUtensils className="mx-auto text-6xl text-gray-300 mb-4" />
                            <p className="text-gray-500 text-lg font-medium">No items available in this kitchen.</p>
                            <p className="text-gray-400 text-sm mt-2">Check back soon for new menu items!</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
});

export default ShopDetail;
