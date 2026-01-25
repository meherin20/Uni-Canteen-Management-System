import axios from "axios";
import React from "react";
import { FaPencilAlt } from "react-icons/fa";
import { FaTrashCan } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import { serverUrl } from "../App";
import { getItemImage } from "../utils/imageMapper";

function OwnerItemCard({ data, onItemDeleted }) {
    const navigate = useNavigate();
    
    // Get the correct image for this item using the image mapper
    const itemImage = getItemImage(data.name, data.image);
    const handleDeleteItem = async () => {
      if (!window.confirm("Are you sure you want to delete this item?")) {
        return;
      }
      try {
        await axios.get(
          `${serverUrl}/api/item/delete/${data._id}`,
          { withCredentials: true }
        );
        // Call callback to refresh parent component if provided
        if (onItemDeleted) {
          onItemDeleted();
        }
      } catch (error) {
        console.error("Delete item error:", error);
        const errorMessage = error.response?.data?.message || error.message || "Failed to delete item. Please try again.";
        alert(errorMessage);
      }
    }
  return (
    <div className="flex bg-white rounded-lg shadow-md overflow-hidden border border-[#ff4d2d] w-full max-w-2xl">
      <div className="w-36 flex-shrink-0 bg-gray-50">
        <img
          src={itemImage}
          alt={data.name}
          className="w-full h-full object-contain"
          onError={(e) => {
            // Fallback to placeholder if image fails to load
            e.target.src = "https://via.placeholder.com/150";
            e.target.onerror = null; // Prevent infinite loop
          }}
        />
      </div>
      <div className="flex flex-col justify-between p-3 flex-1">
        <div>
          <h2 className="text-base font-semibold text-[#ff4d2d]">
            {data.name}
          </h2>
          <p>
            <span className="font-medium text-gray-700">Category:</span>{" "}
            {data.category}
          </p>
          <p>
            <span className="font-medium text-gray-700">Food Type:</span>{" "}
            {data.foodType}
          </p>
        </div>
        <div className="flex items-center justify-between">
          <div className="text-[#ff4d2d] font-bold">
            {data.price}
          </div>
          <div className="flex items-center gap-2 text-[#ff4d2d]">
            <div className="p-2 rounded-full text-[#ff4d2d] hover:bg-[#ff4d2d]/10 cursor-pointer" onClick={()=>navigate(`/edit-item/${data._id}`)}>
                <FaPencilAlt size={16}  />
            </div>
            <div className="p-2 rounded-full text-[#ff4d2d] hover:bg-[#ff4d2d]/10 cursor-pointer" onClick={handleDeleteItem}>
                <FaTrashCan size={16}  />
            </div>
            
          </div>
          
        </div>
      </div>
    </div>
  );
}

export default OwnerItemCard;
