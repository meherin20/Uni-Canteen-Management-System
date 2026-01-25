import React, { useEffect, useState } from "react";
import { IoIosArrowRoundBack } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { FaUtensils } from "react-icons/fa";
import axios from "axios";
import { serverUrl } from "../App";
import { setMyShopData } from "../redux/ownerSlice";
import { ClipLoader } from "react-spinners";
import { getItemImage } from "../utils/imageMapper";

function EditItem() {
  const navigate = useNavigate();
  const { myShopData } = useSelector((state) => state.owner);
  const { itemId } = useParams();
  const [currentItem, setCurrentItem] = useState(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState(0);
  const [frontendImage, setFrontendImage] = useState("");
  const [backendImage, setBackendImage] = useState(null);
  const [category, setCategory] = useState("");
  const [foodType, setFoodType] = useState("");
  const [loading, setLoading] = useState(false);
  
  const categories = [
            "Snacks",
            "Desserts",
            "Burgers",
            "Sandwiches",
            "Drinks",
            "Fast Food",
            "Chinese",
            "Others"]
  const dispatch = useDispatch();
  const handleImage = (e) => {
    const file = e.target.files[0];
    setBackendImage(file);
    setFrontendImage(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!name || !name.trim()) {
      alert("Please enter an item name");
      return;
    }
    if (!category) {
      alert("Please select a category");
      return;
    }
    if (!foodType) {
      alert("Please select a food type");
      return;
    }
    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum < 0) {
      alert("Please enter a valid price");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("category", category);
      formData.append("price", priceNum.toString());
      formData.append("foodType", foodType);
      if (backendImage) {
        formData.append("image", backendImage);
      }
      
      // Add timeout for faster feedback
      const result = await axios.post(
        `${serverUrl}/api/item/edit-item/${itemId}`, 
        formData,
        { 
          withCredentials: true,
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          timeout: 30000 // 30 second timeout
        }
      );
      
      // Update Redux state if shop data is returned
      if (result.data) {
        dispatch(setMyShopData(result.data));
      }
      
      // Show success and navigate immediately
      setLoading(false);
      alert("Item updated successfully!");
      navigate("/kitchen-management");
    } catch (error) {
      console.error("Error updating item:", error);
      setLoading(false);
      
      if (error.code === 'ECONNABORTED') {
        alert("Request timed out. Please check your connection and try again.");
      } else {
        const errorMessage = error.response?.data?.message || error.message || "Failed to update item. Please try again.";
        alert(errorMessage);
      }
    }
  };

  useEffect(() => {
    const handleGetItemById = async () => {
        try {
            const result = await axios.get(
                `${serverUrl}/api/item/get-by-id/${itemId}`,
                { withCredentials: true }
            );
            setCurrentItem(result.data);
        } catch (error) {
            console.log(error);
        }
    }
    handleGetItemById();
  }, [itemId]);

  useEffect(()=>{
      setName(currentItem?.name || "");
      setPrice(currentItem?.price || 0);
      // Use image mapper to get the correct image, fallback to item's image or empty string
      const mappedImage = currentItem?.name 
        ? getItemImage(currentItem.name, currentItem?.image || "")
        : (currentItem?.image || "");
      setFrontendImage(mappedImage);
      setCategory(currentItem?.category || "");
      setFoodType(currentItem?.foodType || "");
  },[currentItem])

  return (
    <div className="flex justify-center items-center flex-col p-6 bg-gradient-to-br from-orange-50 relative to-white min-h-screen">
      <div
        className="absolute top-[20px] left-[20px] z-[10] mb-[10px] cursor-pointer"
        onClick={() => navigate("/")}
      >
        <IoIosArrowRoundBack size={35} className="text-[#ff4d2d]" />
      </div>

      <div className="max-w-lg w-full bg-white p-8 rounded-2xl shadow-xl border border-orange-100 hover:shadow-xl transition-shadow duration-300">
        <div className="flex flex-col items-center text-center mb-4">
          <div className="bg-orange-100 p-4 rounded-full mb-4">
            <FaUtensils className="text-[#ff4d2d] w-16 h-16 sm:w-20 sm:h-20" />
          </div>
          <div className="bg-orange-100 p-4 rounded-full text-3xl font-extrabold text-gray-900">
            Edit Food
          </div>
        </div>
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              type="text"
              placeholder="Enter Shop Name"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              onChange={(e) => setName(e.target.value)}
              value={name}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Food image
            </label>
            <input
              type="file"
              accept="image/*"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              onChange={handleImage}
            />
            {frontendImage && (
              <div className="mt-4">
                <img
                  src={frontendImage}
                  alt={name || "Food item"}
                  className="w-full h-48 object-contain rounded-lg border bg-gray-50"
                  onError={(e) => {
                    // Fallback to placeholder if image fails to load
                    e.target.src = "https://via.placeholder.com/400x200?text=Food+Image";
                    e.target.onerror = null; // Prevent infinite loop
                  }}
                />
              </div>
            )}
            {!frontendImage && (
              <div className="mt-4 w-full h-48 bg-gray-100 rounded-lg border border-gray-300 flex items-center justify-center">
                <p className="text-gray-400 text-sm">No image available</p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Price
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              onChange={(e) => setPrice(e.target.value)}
              value={price}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Category
            </label>
            <select
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              onChange={(e) => setCategory(e.target.value)}
              value={category}
            >
                <option value="">Select a category</option> 
                {categories.map((cate, index) => (
                  <option value={cate} key={index} >
                    {cate}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Food Type
            </label>
            <select
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              onChange={(e) => setFoodType(e.target.value)}
              value={foodType}
            >
                  <option value="Veg" > Veg </option>
                  <option value="NonVeg" > Non-Veg </option>
            </select>
          </div>
            
          <button 
            type="submit"
            className="w-full bg-[#ff4d2d] text-white px-6 py-3 rounded-lg font-semibold shadow-md hover:bg-orange-600 hover:shadow-lg transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed" 
            disabled={loading}
          >
            {loading ? <ClipLoader size={20} color="white"/> : "Save"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default EditItem;
