import React from "react";
import { useNavigate } from "react-router-dom";
import { FaUtensils } from "react-icons/fa";

function ShopCard({ shop }) {
    const navigate = useNavigate();

    return (
        <div 
            className="relative w-[300px] h-[240px] bg-white rounded-3xl shadow-lg border border-gray-100 shrink-0 overflow-hidden group cursor-pointer hover:shadow-2xl transition-all duration-500"
            onClick={() => navigate(`/shop/${shop._id}`)}
        >
            <div className="relative h-[70%] overflow-hidden">
                <img 
                    src={shop.image} 
                    alt={shop.name} 
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full shadow-lg">
                    <span className="text-xs font-semibold text-gray-700 flex items-center gap-1">
                        <FaUtensils size={10} />
                        {shop.items?.length || 0} items
                    </span>
                </div>
            </div>
            <div className="absolute bottom-0 w-full left-0 bg-gradient-to-t from-black via-black/90 to-transparent px-5 py-4">
                <h3 className="text-white font-bold text-xl mb-1 drop-shadow-lg">{shop.name}</h3>
                <p className="text-white/90 text-sm font-medium">Tap to explore menu</p>
            </div>
            <div className="absolute bottom-4 right-4 w-10 h-10 bg-[#ff4d2d] rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-lg">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
            </div>
        </div>
    );
}

export default ShopCard;
