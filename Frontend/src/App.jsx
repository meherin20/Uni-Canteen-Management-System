import React, { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import useGetCurrentUser from "./hooks/useGetCurrentUser";
import { useSelector } from "react-redux";
import { ClipLoader } from "react-spinners";
import Landing from "./pages/Landing";

// Lazy load routes for code splitting
const SignUp = lazy(() => import("./pages/SignUp"));
const SignIn = lazy(() => import("./pages/SignIn"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const Home = lazy(() => import("./pages/Home"));
const CreateEditShop = lazy(() => import("./pages/CreateEditShop"));
const AddItem = lazy(() => import("./pages/AddItem"));
const EditItem = lazy(() => import("./pages/EditItem"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Orders = lazy(() => import("./pages/Orders"));
const ShopDetail = lazy(() => import("./pages/ShopDetail"));
const OwnerOrders = lazy(() => import("./pages/OwnerOrders"));
const AssignedOrders = lazy(() => import("./pages/AssignedOrders"));
const CompletedOrders = lazy(() => import("./pages/CompletedOrders"));
const KitchenManagement = lazy(() => import("./pages/KitchenManagement"));

export const serverUrl = "http://localhost:8000";

// Loading fallback component
const LoadingFallback = () => (
  <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 flex items-center justify-center">
    <ClipLoader size={50} color="#ff4d2d" />
  </div>
);

const App = () => {
  // Only fetch current user on mount - other hooks will run conditionally in their components
  useGetCurrentUser();
  const {userData} = useSelector(state => state.user);
  
  return (
    <Suspense fallback={<LoadingFallback />}>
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
        <Route path="/assigned-orders" element={userData?.role === "owner"? <AssignedOrders/> : <Navigate to={"/landing"}/>} />
        <Route path="/completed-orders" element={userData?.role === "owner"? <CompletedOrders/> : <Navigate to={"/landing"}/>} />
        <Route path="/kitchen-management" element={userData?.role === "owner"? <KitchenManagement/> : <Navigate to={"/landing"}/>} />
      </Routes>
    </Suspense>
  );
};

export default App;
