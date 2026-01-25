import React, { useState, useEffect } from "react";
import axios from "axios";
import { serverUrl } from "../App";
import Nav from "../components/Nav";
import { ClipLoader } from "react-spinners";
import { useNavigate } from "react-router-dom";
import { FaPlus, FaUtensils } from "react-icons/fa";
import OwnerItemCard from "../components/OwnerItemCard";
import olympiaImg from "../assets/olympia.png";
import khansImg from "../assets/khanspic.png";
import brewImg from "../assets/brew.png";
import neptuneImg from "../assets/neptune.png";
import cpImg from "../assets/cp.png";

function KitchenManagement() {
  const navigate = useNavigate();
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedShops, setExpandedShops] = useState(new Set());

  // Map shop names to local image assets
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

  useEffect(() => {
    fetchAllShops();
  }, []);

  const fetchAllShops = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${serverUrl}/api/shop/all`, {
        withCredentials: true,
      });
      if (response.data && Array.isArray(response.data)) {
        // Filter out "Cafe Shaan" from the shops list
        const filteredShops = response.data.filter(
          (shop) => shop.name?.toLowerCase() !== "cafe shaan"
        );
        setShops(filteredShops);
      } else {
        setShops([]);
      }
    } catch (error) {
      console.error("Error fetching shops:", error);
      setShops([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleShopExpansion = (shopId) => {
    const newExpanded = new Set(expandedShops);
    if (newExpanded.has(shopId)) {
      newExpanded.delete(shopId);
    } else {
      newExpanded.add(shopId);
    }
    setExpandedShops(newExpanded);
  };

  const handleAddItem = (shopId) => {
    navigate(`/add-item?shopId=${shopId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fff9f6] flex items-center justify-center">
        <ClipLoader size={50} color="#ff4d2d" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fff9f6]">
      <Nav />
      <div className="pt-24 pb-8 px-4 max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <FaUtensils className="text-[#ff4d2d]" />
            Kitchen Management
          </h1>
          <button
            onClick={() => navigate("/create-edit-shop")}
            className="bg-[#ff4d2d] text-white px-6 py-2 rounded-lg font-medium hover:bg-[#e04324] transition-colors flex items-center gap-2"
          >
            <FaPlus size={18} />
            Add Kitchen
          </button>
        </div>

        {shops.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <FaUtensils className="text-[#ff4d2d] w-20 h-20 mx-auto mb-4" />
            <p className="text-gray-500 text-lg mb-4">No kitchens found</p>
            <button
              onClick={() => navigate("/create-edit-shop")}
              className="bg-[#ff4d2d] text-white px-6 py-2 rounded-lg font-medium hover:bg-[#e04324] transition-colors"
            >
              Add Your First Kitchen
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {shops.map((shop) => (
              <div
                key={shop._id}
                className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200"
              >
                {/* Shop Header */}
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <img
                        src={getShopImage(shop.name) || shop.image || "https://via.placeholder.com/150"}
                        alt={shop.name}
                        className="w-24 h-24 object-contain rounded-lg border border-gray-200 bg-gray-50"
                        onError={(e) => {
                          // Fallback to placeholder if image fails to load
                          e.target.src = "https://via.placeholder.com/150";
                        }}
                      />
                      <div className="flex-1">
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">
                          {shop.name}
                        </h2>
                        {shop.city && shop.state && (
                          <p className="text-gray-600">
                            {shop.city}, {shop.state}
                          </p>
                        )}
                        {shop.address && (
                          <p className="text-gray-500 text-sm">{shop.address}</p>
                        )}
                        {shop.owner && (
                          <p className="text-gray-500 text-sm mt-1">
                            Owner: {shop.owner.fullName || shop.owner.email || "N/A"}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => handleAddItem(shop._id)}
                        className="bg-[#ff4d2d] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#e04324] transition-colors flex items-center gap-2 whitespace-nowrap"
                      >
                        <FaPlus size={16} />
                        Add Item
                      </button>
                      <button
                        onClick={() => toggleShopExpansion(shop._id)}
                        className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                      >
                        {expandedShops.has(shop._id) ? "Hide Items" : "Show Items"} ({shop.items?.length || 0})
                      </button>
                    </div>
                  </div>
                </div>

                {/* Shop Items */}
                {expandedShops.has(shop._id) && (
                  <div className="p-6 bg-gray-50">
                    {shop.items && shop.items.length > 0 ? (
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">
                          Menu Items ({shop.items.length})
                        </h3>
                        <div className="grid grid-cols-1 gap-4">
                          {shop.items.map((item, index) => (
                            <OwnerItemCard 
                              key={item._id || index} 
                              data={item} 
                              onItemDeleted={fetchAllShops}
                            />
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <FaUtensils className="text-gray-400 w-16 h-16 mx-auto mb-4" />
                        <p className="text-gray-500 mb-4">No items in this kitchen</p>
                        <button
                          onClick={() => handleAddItem(shop._id)}
                          className="bg-[#ff4d2d] text-white px-6 py-2 rounded-lg font-medium hover:bg-[#e04324] transition-colors"
                        >
                          Add First Item
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default KitchenManagement;
