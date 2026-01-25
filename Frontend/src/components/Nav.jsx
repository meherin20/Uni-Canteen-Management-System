import React, { useState, useEffect, useRef } from "react";
import { FaLocationDot } from "react-icons/fa6";
import { FaSearch } from "react-icons/fa";
import { FiShoppingCart } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { ImCross } from "react-icons/im";
import axios from "axios";
import { setUserData } from "../redux/userSlice";
import { serverUrl } from "../App";
import { FaPlus } from "react-icons/fa6";
import { TbReceiptBitcoin } from "react-icons/tb";
import { FaTruck } from "react-icons/fa";
import { FaCheckCircle } from "react-icons/fa";
import { useNavigate } from 'react-router-dom';
import useGetCart from "../hooks/useGetCart";
import { getItemImage } from "../utils/imageMapper";

function Nav() {
  const { userData, currentCity } = useSelector((state) => state.user);
  const { myShopData } = useSelector((state) => state.owner);
  const { cartData } = useSelector((state) => state.cart);
  const { ownerOrders } = useSelector((state) => state.order);
  const [showInfo, setShowInfo] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [localCartCount, setLocalCartCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchTimeoutRef = useRef(null);
  const searchRefMobile = useRef(null);
  const searchRefDesktop = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  // Always call hook, but it will only fetch if user is logged in
  if (userData) {
    useGetCart();
  }

  // Handle search input change with debouncing
  useEffect(() => {
    if (searchQuery.trim().length === 0) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Set new timeout for debounced search
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const response = await axios.get(
          `${serverUrl}/api/item/search?query=${encodeURIComponent(searchQuery)}`,
          { withCredentials: true }
        );
        setSearchResults(response.data || []);
        setShowSearchResults(true);
      } catch (error) {
        console.error("Search error:", error);
        setSearchResults([]);
        setShowSearchResults(false);
      }
    }, 300); // 300ms debounce

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      const isMobileClick = searchRefMobile.current && searchRefMobile.current.contains(event.target);
      const isDesktopClick = searchRefDesktop.current && searchRefDesktop.current.contains(event.target);
      
      if (!isMobileClick && !isDesktopClick) {
        setShowSearchResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Handle item click - navigate to shop
  const handleItemClick = (item) => {
    if (item.shop && item.shop._id) {
      navigate(`/shop/${item.shop._id}`);
      setSearchQuery("");
      setSearchResults([]);
      setShowSearchResults(false);
    }
  };

  // Check localStorage for cart count if server cart is empty
  useEffect(() => {
    if (userData && (!cartData || !cartData.items || cartData.items.length === 0)) {
      const localCartStr = localStorage.getItem('localCart');
      if (localCartStr) {
        try {
          const localCart = JSON.parse(localCartStr);
          setLocalCartCount(localCart.items?.length || 0);
        } catch (e) {
          setLocalCartCount(0);
        }
      } else {
        setLocalCartCount(0);
      }
    } else {
      setLocalCartCount(0);
    }
    
    // Listen for cart updates
    const handleCartUpdate = () => {
      if (userData && (!cartData || !cartData.items || cartData.items.length === 0)) {
        const localCartStr = localStorage.getItem('localCart');
        if (localCartStr) {
          try {
            const localCart = JSON.parse(localCartStr);
            setLocalCartCount(localCart.items?.length || 0);
          } catch (e) {
            setLocalCartCount(0);
          }
        } else {
          setLocalCartCount(0);
        }
      } else {
        setLocalCartCount(0);
      }
    };
    
    window.addEventListener('cartUpdated', handleCartUpdate);
    return () => window.removeEventListener('cartUpdated', handleCartUpdate);
  }, [userData, cartData]);
  
  const handleLogOut = async () => {
    try {
      const result = await axios.post(
        `${serverUrl}/api/auth/signout`,
        {},
        { withCredentials: true }
      );
      dispatch(setUserData(null));
    } catch (error) {
      console.log(error);
    }
  };
  
  // Don't render Nav if no user data (for landing page)
  if (!userData) return null;

  return (
    <div className="w-full h-[85px] flex items-center justify-between md:justify-center gap-[30px] px-4 md:px-6 fixed top-0 z-[9999] bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm">
      {showSearch && userData?.role == "user" && (
        <div className="w-[90%] h-[70px] bg-white shadow-2xl rounded-2xl items-center gap-[20px] flex fixed top-[85px] md:hidden z-50 border border-gray-100">
          <div className="flex items-center w-[30%] overflow-hidden gap-[10px] px-[10px] border-r-[2px] border-gray-200">
            <FaLocationDot size={22} className="text-[#ff4d2d]" />
            <div className="w-[80%] truncate text-gray-700 font-medium text-sm">{currentCity}</div>
          </div>
          <div className="w-[80%] flex items-center gap-[10px] px-2 relative" ref={searchRefMobile}>
            <FaSearch size={20} className="text-[#ff4d2d]" />
            <input
              type="text"
              placeholder="Search delicious food..."
              className="px-2 text-gray-700 outline-0 w-full bg-transparent placeholder-gray-400"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchQuery.trim().length > 0 && setShowSearchResults(true)}
            />
            {showSearchResults && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-100 max-h-[400px] overflow-y-auto z-[10001]">
                {searchResults.map((item) => (
                  <div
                    key={`${item._id}-${item.shop._id}`}
                    onClick={() => handleItemClick(item)}
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
                  >
                    <img
                      src={getItemImage(item.name, item.image)}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-lg"
                      onError={(e) => {
                        e.target.src = "https://via.placeholder.com/64x64?text=Food";
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 truncate">{item.name}</p>
                      <p className="text-sm text-gray-600 truncate">{item.shop.name}</p>
                      <p className="text-sm font-bold text-[#ff4d2d]">{item.price}৳</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <h1 
        className="text-3xl md:text-4xl font-extrabold mb-2 cursor-pointer"
        onClick={() => navigate("/")}
      >
        <span className="bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] bg-clip-text text-transparent">Uni</span><span className="text-gray-900">Can</span>
      </h1>
      {userData?.role == "user" && (
        <div className="md:w-[60%] lg:w-[40%] h-[65px] bg-white/90 backdrop-blur-sm rounded-2xl items-center gap-[20px] hidden md:flex border border-gray-100 shadow-lg">
          <div className="flex items-center w-[30%] overflow-hidden gap-[10px] px-4 border-r-[2px] border-gray-200">
            <FaLocationDot size={22} className="text-[#ff4d2d]" />
            <div className="w-[80%] truncate text-gray-700 font-semibold text-sm">{currentCity}</div>
          </div>
          <div className="w-[80%] flex items-center gap-[10px] px-4 relative" ref={searchRefDesktop}>
            <FaSearch size={20} className="text-[#ff4d2d]" />
            <input
              type="text"
              placeholder="Search delicious food..."
              className="px-2 text-gray-700 outline-0 w-full bg-transparent placeholder-gray-400 font-medium"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchQuery.trim().length > 0 && setShowSearchResults(true)}
            />
            {showSearchResults && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-100 max-h-[400px] overflow-y-auto z-[10001]">
                {searchResults.map((item) => (
                  <div
                    key={`${item._id}-${item.shop._id}`}
                    onClick={() => handleItemClick(item)}
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
                  >
                    <img
                      src={getItemImage(item.name, item.image)}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-lg"
                      onError={(e) => {
                        e.target.src = "https://via.placeholder.com/64x64?text=Food";
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 truncate">{item.name}</p>
                      <p className="text-sm text-gray-600 truncate">{item.shop.name}</p>
                      <p className="text-sm font-bold text-[#ff4d2d]">{item.price}৳</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center gap-4">
        {userData?.role == "user" &&
          (showSearch ? (
            <ImCross
              size={22}
              className="text-[#ff4d2d] md:hidden cursor-pointer hover:rotate-90 transition-transform duration-300"
              onClick={() => setShowSearch(false)}
            />
          ) : (
            <FaSearch
              size={22}
              className="text-[#ff4d2d] md:hidden cursor-pointer hover:scale-110 transition-transform duration-300"
              onClick={() => setShowSearch(true)}
            />
          ))}

        {userData?.role == "user" && (
          <div 
            className="relative cursor-pointer group" 
            onClick={() => navigate("/checkout")}
          >
            <div className="relative">
              <FiShoppingCart size={26} className="text-[#ff4d2d] group-hover:scale-110 transition-transform duration-300" />
              {((cartData?.items?.length > 0) || localCartCount > 0) && (
                <span className="absolute -right-2 -top-2 bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shadow-lg animate-bounce">
                  {cartData?.items?.length || localCartCount}
                </span>
              )}
            </div>
          </div>
        )}

        {userData?.role == "owner" ? (
          <>
            {myShopData && <>
              <button 
                className="hidden md:flex items-center gap-2 cursor-pointer rounded-xl bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] text-white px-4 py-2.5 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 font-semibold text-sm"
                onClick={()=>navigate("/add-item")}
              >
                <FaPlus size={18} />
                <span>Add Item</span>
            </button>
              <button 
                className="md:hidden flex items-center cursor-pointer rounded-xl bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] text-white p-2.5 shadow-lg hover:shadow-xl transition-all duration-300"
                onClick={()=>navigate("/add-item")}
              >
              <FaPlus size={20} />
            </button>
            </>}
            <div 
              className="hidden md:flex items-center gap-2 cursor-pointer relative px-4 py-2.5 rounded-xl bg-white/80 backdrop-blur-sm text-[#ff4d2d] font-semibold hover:bg-white transition-all duration-300 border border-[#ff4d2d]/20 shadow-md"
              onClick={() => navigate("/owner-orders")}
            >
              <TbReceiptBitcoin size={22}/>
              <span>Orders</span>
              {ownerOrders?.filter(o => o.status === "pending")?.length > 0 && (
                <span className="absolute -right-2 -top-2 text-xs text-white bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] rounded-full px-2 py-0.5 font-bold shadow-lg animate-pulse">
                  {ownerOrders.filter(o => o.status === "pending").length}
                </span>
              )}
            </div>
            <div 
              className="md:hidden flex items-center gap-2 cursor-pointer relative px-3 py-2.5 rounded-xl bg-white/80 backdrop-blur-sm text-[#ff4d2d] font-semibold border border-[#ff4d2d]/20 shadow-md"
              onClick={() => navigate("/owner-orders")}
            >
              <TbReceiptBitcoin size={22}/>
              {ownerOrders?.filter(o => o.status === "pending")?.length > 0 && (
                <span className="absolute -right-1 -top-1 text-xs text-white bg-gradient-to-r from-[#ff4d2d] to-[#ff6b4d] rounded-full w-5 h-5 flex items-center justify-center font-bold shadow-lg">
                  {ownerOrders.filter(o => o.status === "pending").length}
                </span>
              )}
            </div>
            
            {/* Assigned Orders Button - Desktop */}
            <div 
              className="hidden md:flex items-center gap-2 cursor-pointer px-4 py-2.5 rounded-xl bg-white/80 backdrop-blur-sm text-[#ff4d2d] font-semibold hover:bg-white transition-all duration-300 border border-[#ff4d2d]/20 shadow-md"
              onClick={() => navigate("/assigned-orders")}
            >
              <FaTruck size={20}/>
              <span>Assigned Order</span>
            </div>
            
            {/* Assigned Orders Button - Mobile */}
            <div 
              className="md:hidden flex items-center cursor-pointer px-3 py-2.5 rounded-xl bg-white/80 backdrop-blur-sm text-[#ff4d2d] font-semibold border border-[#ff4d2d]/20 shadow-md"
              onClick={() => navigate("/assigned-orders")}
            >
              <FaTruck size={20}/>
            </div>
            
            {/* Completed Orders Button - Desktop */}
            <div 
              className="hidden md:flex items-center gap-2 cursor-pointer px-4 py-2.5 rounded-xl bg-white/80 backdrop-blur-sm text-[#ff4d2d] font-semibold hover:bg-white transition-all duration-300 border border-[#ff4d2d]/20 shadow-md"
              onClick={() => navigate("/completed-orders")}
            >
              <FaCheckCircle size={20}/>
              <span>Completed Order</span>
            </div>
            
            {/* Completed Orders Button - Mobile */}
            <div 
              className="md:hidden flex items-center cursor-pointer px-3 py-2.5 rounded-xl bg-white/80 backdrop-blur-sm text-[#ff4d2d] font-semibold border border-[#ff4d2d]/20 shadow-md"
              onClick={() => navigate("/completed-orders")}
            >
              <FaCheckCircle size={20}/>
            </div>
          </>
        ) : (
          <>
            <button 
              onClick={() => navigate("/orders")}
              className="hidden md:block px-4 py-2.5 rounded-xl bg-white/80 backdrop-blur-sm text-[#ff4d2d] text-sm font-semibold hover:bg-white transition-all duration-300 border border-[#ff4d2d]/20 shadow-md"
            >
          My Orders
        </button>
            <button 
              onClick={() => navigate("/orders")}
              className="md:hidden px-3 py-2 rounded-xl bg-white/80 backdrop-blur-sm text-[#ff4d2d] text-xs font-semibold border border-[#ff4d2d]/20 shadow-md"
            >
              Orders
            </button>
          </>
        )}

        
        <div className="relative">
        <div
            className="w-[45px] h-[45px] rounded-full flex items-center justify-center bg-gradient-to-br from-[#ff4d2d] to-[#ff6b4d] text-white text-lg shadow-xl font-bold cursor-pointer hover:scale-110 transition-transform duration-300 border-2 border-white"
          onClick={() => setShowInfo((prev) => !prev)}
        >
          {userData?.fullName.slice(0, 1).toUpperCase()}
        </div>
          
        {showInfo && (
            <div className="absolute top-[60px] right-0 w-[200px] bg-white/95 backdrop-blur-xl rounded-2xl p-5 flex flex-col gap-3 z-[10000] border border-gray-100 shadow-2xl animate-fade-in">
              <div className="text-lg font-bold text-gray-900 pb-2 border-b border-gray-200">
              {userData?.fullName}
            </div>
              {userData?.role == "user" && (
                <div 
                  className="md:hidden text-[#ff4d2d] font-semibold cursor-pointer hover:text-[#ff6b4d] transition-colors py-1"
                  onClick={() => {
                    navigate("/orders");
                    setShowInfo(false);
                  }}
                >
                My Orders
                </div>
              )}
              {userData?.role == "deliveryBoy" && (
                <div 
                  className="md:hidden text-[#ff4d2d] font-semibold cursor-pointer hover:text-[#ff6b4d] transition-colors py-1"
                  onClick={() => {
                    navigate("/orders");
                    setShowInfo(false);
                  }}
                >
              My Orders
                </div>
              )}
            <div
                className="text-[#ff4d2d] font-semibold cursor-pointer hover:text-[#ff6b4d] transition-colors py-1"
              onClick={handleLogOut}
            >
              Log Out
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}

export default Nav;
