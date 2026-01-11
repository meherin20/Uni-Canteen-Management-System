import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import SignUp from "./pages/SignUp";
import SignIn from "./pages/SignIn";
import ForgotPassword from "./pages/ForgotPassword";
import useGetCurrentUser from "./hooks/useGetCurrentUser";
import { useSelector } from "react-redux";
import Home from "./pages/Home";
import useGetCity from './hooks/useGetCity';
import useGetMyShop from "./hooks/useGetMyShop";
import CreateEditShop from "./pages/CreateEditShop";
import AddItem from "./pages/AddItem";
import EditItem from "./pages/EditItem";
import useGetShopByCity from "./hooks/useGetShopByCity";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import ShopDetail from "./pages/ShopDetail";
import OwnerOrders from "./pages/OwnerOrders";
import Landing from "./pages/Landing";
import KitchenManagement from "./pages/KitchenManagement";

export const serverUrl = "http://localhost:8000";
const App = () => {
  useGetCurrentUser();
  useGetCity();
  useGetMyShop();
  useGetShopByCity();
  const {userData} = useSelector(state => state.user);
  
  return (
    <Routes>
      <Route path="/landing" element={<Landing />} />
      <Route path="/signup" element={!userData? <SignUp /> : <Navigate to={"/"}/>} />
      <Route path="/signin" element={!userData? <SignIn /> : <Navigate to={"/"}/>} />
      <Route path="/forgot-password" element={!userData? <ForgotPassword /> : <Navigate to={"/"}/>} />
      <Route path="/shop/:shopId" element={<ShopDetail/>} />
      <Route path="/" element={userData? <Home/> : <Navigate to={"/landing"}/>} />
      <Route path="/create-edit-shop" element={userData? <CreateEditShop/> : <Navigate to={"/signin"}/>} />
      <Route path="/add-item" element={userData? <AddItem/> : <Navigate to={"/signin"}/>} />
      <Route path="/edit-item/:itemId" element={userData? <EditItem/> : <Navigate to={"/signin"}/>} />
      <Route path="/checkout" element={userData? <Checkout/> : <Navigate to={"/signin"}/>} />
      <Route path="/orders" element={userData?.role === "user"? <Orders/> : <Navigate to={"/landing"}/>} />
      <Route path="/owner-orders" element={userData?.role === "owner"? <OwnerOrders/> : <Navigate to={"/landing"}/>} />
      <Route path="/kitchen-management" element={userData?.role === "owner"? <KitchenManagement/> : <Navigate to={"/landing"}/>} />
    </Routes>
  );
};

export default App;
