import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { serverUrl } from "../App";
import ItemCard from "../components/ItemCard";
import Nav from "../components/Nav";
import { IoIosArrowRoundBack } from "react-icons/io";
import { ClipLoader } from "react-spinners";
import { FaUtensils, FaMapMarkerAlt, FaShoppingCart } from "react-icons/fa";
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
import olympiaImg from "../assets/olympia.png";
import khansImg from "../assets/khanspic.png";
import brewImg from "../assets/brew.png";
import neptuneImg from "../assets/neptune.png";
import cpImg from "../assets/cp.png";

function ShopDetail() {
    const { shopId } = useParams();
    const navigate = useNavigate();
    const { userData } = useSelector((state) => state.user);
    const { cartData } = useSelector((state) => state.cart);
    const [shop, setShop] = useState(null);
    const [loading, setLoading] = useState(true);
    const [localCartCount, setLocalCartCount] = useState(0);
    
    // Get shop image from assets
    const getShopImage = (shopName) => {
        const imageMap = {
            "Olympia Kitchen": olympiaImg,
            "Khans Kitchen": khansImg,
            "Brew": brewImg,
            "Neptune": neptuneImg,
            "CP": cpImg
        };
        return imageMap[shopName] || null;
    };
    
    // Update local cart count for non-logged-in users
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
        const interval = setInterval(updateLocalCartCount, 500);
        window.addEventListener('cartUpdated', updateLocalCartCount);
        return () => {
            clearInterval(interval);
            window.removeEventListener('cartUpdated', updateLocalCartCount);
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
                                // Replace item images with custom images
                                const itemsWithCustomImages = (kitchenData.items || []).map(item => {
                                    const itemName = item.name.toLowerCase().trim();
                                    // Check for chowmein/chawmein first
                                    if (itemName.includes('chawmein') || itemName.includes('chowmein')) {
                                        return { ...item, image: chowmeinImg };
                                    }
                                    // Check for shorma/shawarma
                                    if (itemName === 'shorma' || itemName === 'shawarma' || itemName.includes('shorma') || itemName.includes('shawarma')) {
                                        return { ...item, image: shormaImg };
                                    }
                                    // Check for pizza
                                    if (itemName === 'pizza' || itemName.includes('pizza')) {
                                        return { ...item, image: pizzaImg };
                                    }
                                    // Check for burger
                                    if (itemName === 'burger' || itemName.includes('burger')) {
                                        return { ...item, image: burgerImg };
                                    }
                                    // Check for sandwich
                                    if (itemName === 'sandwich' || itemName.includes('sandwich')) {
                                        return { ...item, image: sandwichImg };
                                    }
                                    // Check for chicken roll
                                    if (itemName === 'chicken roll' || itemName.includes('chicken roll') || itemName.includes('chickenroll')) {
                                        return { ...item, image: chickenRollImg };
                                    }
                                    // Check for patties/patis
                                    if (itemName === 'patties' || itemName === 'patis' || itemName.includes('patties') || itemName.includes('patis')) {
                                        return { ...item, image: pattiesImg };
                                    }
                                    if (itemName.includes('bhorta')) {
                                        return { ...item, image: bhortaImg };
                                    }
                                    if (itemName.includes('khichuri') && itemName.includes('dim')) {
                                        return { ...item, image: khichuriDimImg };
                                    }
                                    if (itemName.includes('khichuri') && itemName.includes('murgi')) {
                                        return { ...item, image: khichuriMurgiImg };
                                    }
                                    if (itemName.includes('fried rice') || (itemName.includes('fried') && itemName.includes('rice'))) {
                                        return { ...item, image: friedRiceImg };
                                    }
                                    if (itemName === 'mach' || itemName.includes('mach')) {
                                        return { ...item, image: machImg };
                                    }
                                    if (itemName.includes('teheri')) {
                                        return { ...item, image: teheriImg };
                                    }
                                    if (itemName.includes('polao') && itemName.includes('roast')) {
                                        return { ...item, image: polaoRoastImg };
                                    }
                                    if (itemName.includes('shada bhat') || itemName.includes('shada bhat')) {
                                        return { ...item, image: shadaBhatImg };
                                    }
                                    return item;
                                });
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
                    
                    // Replace item images with custom images
                    const itemsWithCustomImages = itemsResponse.data.map(item => {
                        const itemName = item.name.toLowerCase().trim();
                        // Check for chowmein/chawmein first (before other checks that might match)
                        if (itemName === 'chawmein' || itemName === 'chowmein' || itemName.includes('chawmein') || itemName.includes('chowmein')) {
                            return { ...item, image: chowmeinImg };
                        }
                        // Check for shorma/shawarma
                        if (itemName === 'shorma' || itemName === 'shawarma' || itemName.includes('shorma') || itemName.includes('shawarma')) {
                            return { ...item, image: shormaImg };
                        }
                        // Check for pizza
                        if (itemName === 'pizza' || itemName.includes('pizza')) {
                            return { ...item, image: pizzaImg };
                        }
                        // Check for burger
                        if (itemName === 'burger' || itemName.includes('burger')) {
                            return { ...item, image: burgerImg };
                        }
                        // Check for sandwich
                        if (itemName === 'sandwich' || itemName.includes('sandwich')) {
                            return { ...item, image: sandwichImg };
                        }
                        // Check for chicken roll
                        if (itemName === 'chicken roll' || itemName.includes('chicken roll') || itemName.includes('chickenroll')) {
                            return { ...item, image: chickenRollImg };
                        }
                        // Check for patties/patis
                        if (itemName === 'patties' || itemName === 'patis' || itemName.includes('patties') || itemName.includes('patis')) {
                            return { ...item, image: pattiesImg };
                        }
                        if (itemName.includes('bhorta')) {
                            return { ...item, image: bhortaImg };
                        }
                        if (itemName.includes('khichuri') && itemName.includes('dim')) {
                            return { ...item, image: khichuriDimImg };
                        }
                        if (itemName.includes('khichuri') && itemName.includes('murgi')) {
                            return { ...item, image: khichuriMurgiImg };
                        }
                        if (itemName.includes('fried rice') || (itemName.includes('fried') && itemName.includes('rice'))) {
                            return { ...item, image: friedRiceImg };
                        }
                        if (itemName === 'mach' || itemName.includes('mach')) {
                            return { ...item, image: machImg };
                        }
                        if (itemName.includes('teheri')) {
                            return { ...item, image: teheriImg };
                        }
                        if (itemName.includes('polao') && itemName.includes('roast')) {
                            return { ...item, image: polaoRoastImg };
                        }
                        if (itemName.includes('shada bhat') || itemName.includes('shada bhat')) {
                            return { ...item, image: shadaBhatImg };
                        }
                        return item;
                    });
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
                        
                        // Replace item images with custom images
                        const itemsWithCustomImages = itemsResponse.data.map(item => {
                            const itemName = item.name.toLowerCase().trim();
                            // Check for chowmein/chawmein first
                            if (itemName.includes('chawmein') || itemName.includes('chowmein')) {
                                return { ...item, image: chowmeinImg };
                            }
                            // Check for shorma/shawarma
                            if (itemName === 'shorma' || itemName === 'shawarma' || itemName.includes('shorma') || itemName.includes('shawarma')) {
                                return { ...item, image: shormaImg };
                            }
                            // Check for pizza
                            if (itemName === 'pizza' || itemName.includes('pizza')) {
                                return { ...item, image: pizzaImg };
                            }
                            // Check for burger
                            if (itemName === 'burger' || itemName.includes('burger')) {
                                return { ...item, image: burgerImg };
                            }
                            // Check for sandwich
                            if (itemName === 'sandwich' || itemName.includes('sandwich')) {
                                return { ...item, image: sandwichImg };
                            }
                            // Check for chicken roll
                            if (itemName === 'chicken roll' || itemName.includes('chicken roll') || itemName.includes('chickenroll')) {
                                return { ...item, image: chickenRollImg };
                            }
                            // Check for patties/patis
                            if (itemName === 'patties' || itemName === 'patis' || itemName.includes('patties') || itemName.includes('patis')) {
                                return { ...item, image: pattiesImg };
                            }
                            if (itemName.includes('bhorta')) {
                                return { ...item, image: bhortaImg };
                            }
                            if (itemName.includes('khichuri') && itemName.includes('dim')) {
                                return { ...item, image: khichuriDimImg };
                            }
                            if (itemName.includes('khichuri') && itemName.includes('murgi')) {
                                return { ...item, image: khichuriMurgiImg };
                            }
                            if (itemName.includes('fried rice') || (itemName.includes('fried') && itemName.includes('rice'))) {
                                return { ...item, image: friedRiceImg };
                            }
                            if (itemName === 'mach' || itemName.includes('mach')) {
                                return { ...item, image: machImg };
                            }
                            if (itemName.includes('teheri')) {
                                return { ...item, image: teheriImg };
                            }
                            if (itemName.includes('polao') && itemName.includes('roast')) {
                                return { ...item, image: polaoRoastImg };
                            }
                            if (itemName.includes('shada bhat') || itemName.includes('shada bhat')) {
                                return { ...item, image: shadaBhatImg };
                            }
                            return item;
                        });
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
                            // Replace item images with custom images
                            const itemsWithCustomImages = (kitchenData.items || []).map(item => {
                                const itemName = item.name.toLowerCase().trim();
                                // Check for chowmein/chawmein first
                                if (itemName.includes('chawmein') || itemName.includes('chowmein')) {
                                    return { ...item, image: chowmeinImg };
                                }
                                // Check for shorma/shawarma
                                if (itemName === 'shorma' || itemName === 'shawarma' || itemName.includes('shorma') || itemName.includes('shawarma')) {
                                    return { ...item, image: shormaImg };
                                }
                                // Check for pizza
                                if (itemName === 'pizza' || itemName.includes('pizza')) {
                                    return { ...item, image: pizzaImg };
                                }
                                // Check for burger
                                if (itemName === 'burger' || itemName.includes('burger')) {
                                    return { ...item, image: burgerImg };
                                }
                                // Check for sandwich
                                if (itemName === 'sandwich' || itemName.includes('sandwich')) {
                                    return { ...item, image: sandwichImg };
                                }
                                // Check for chicken roll
                                if (itemName === 'chicken roll' || itemName.includes('chicken roll') || itemName.includes('chickenroll')) {
                                    return { ...item, image: chickenRollImg };
                                }
                                // Check for patties/patis
                                if (itemName === 'patties' || itemName === 'patis' || itemName.includes('patties') || itemName.includes('patis')) {
                                    return { ...item, image: pattiesImg };
                                }
                                if (itemName.includes('bhorta')) {
                                    return { ...item, image: bhortaImg };
                                }
                                if (itemName.includes('khichuri') && itemName.includes('dim')) {
                                    return { ...item, image: khichuriDimImg };
                                }
                                if (itemName.includes('khichuri') && itemName.includes('murgi')) {
                                    return { ...item, image: khichuriMurgiImg };
                                }
                                if (itemName.includes('fried rice') || (itemName.includes('fried') && itemName.includes('rice'))) {
                                    return { ...item, image: friedRiceImg };
                                }
                                if (itemName === 'mach' || itemName.includes('mach')) {
                                    return { ...item, image: machImg };
                                }
                                if (itemName.includes('teheri')) {
                                    return { ...item, image: teheriImg };
                                }
                                if (itemName.includes('polao') && itemName.includes('roast')) {
                                    return { ...item, image: polaoRoastImg };
                                }
                                if (itemName.includes('shada bhat') || itemName.includes('shada bhat')) {
                                    return { ...item, image: shadaBhatImg };
                                }
                                return item;
                            });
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
                    <div className="relative h-80 overflow-hidden">
                        <img
                            src={getShopImage(shop.name) || shop.image}
                            alt={shop.name}
                            className="w-full h-full object-cover"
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
}

export default ShopDetail;
