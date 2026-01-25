import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { serverUrl } from "../App";
import { setOwnerOrders, updateOrder } from "../redux/orderSlice";
import Nav from "../components/Nav";
import { ClipLoader } from "react-spinners";
import useGetOwnerOrders from "../hooks/useGetOwnerOrders";

const statusColors = {
    pending: "bg-yellow-100 text-yellow-800",
    assigned: "bg-blue-100 text-blue-800",
    on_the_way: "bg-purple-100 text-purple-800",
    delivered: "bg-green-100 text-green-800",
    payment_confirmed: "bg-green-200 text-green-900",
    cancelled: "bg-red-100 text-red-800"
};

// Helper function to calculate time difference
const getTimeDifference = (startDate, endDate) => {
    if (!startDate || !endDate) return null;
    const diff = Math.abs(new Date(endDate) - new Date(startDate));
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    if (minutes > 0) {
        return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
};

// Helper function to format time
const formatTime = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleString();
};

function OwnerOrders() {
    useGetOwnerOrders();
    const dispatch = useDispatch();
    const { ownerOrders, isLoading } = useSelector((state) => state.order);
    const [broadcastingOrderId, setBroadcastingOrderId] = useState(null);

    const handleBroadcastOrder = async (orderId) => {
        setBroadcastingOrderId(orderId);
        try {
            const response = await axios.post(
                `${serverUrl}/api/order/broadcast/${orderId}`,
                {},
                { withCredentials: true }
            );
            alert(response.data.message || "Order broadcasted to all delivery persons!");
            // Refresh orders without page reload
            const refreshResponse = await axios.get(`${serverUrl}/api/order/owner-orders`, {
                withCredentials: true
            });
            dispatch(setOwnerOrders(refreshResponse.data));
        } catch (error) {
            console.error("Error broadcasting order:", error);
            const errorMessage = error.response?.data?.message || 
                                error.response?.data || 
                                error.message || 
                                "Failed to broadcast order. Please try again.";
            alert(errorMessage);
        } finally {
            setBroadcastingOrderId(null);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#fff9f6] flex items-center justify-center">
                <ClipLoader size={50} color="#ff4d2d" />
            </div>
        );
    }

    const pendingOrders = ownerOrders?.filter(o => o.status === "pending") || [];

    return (
        <div className="min-h-screen bg-[#fff9f6]">
            <Nav />
            <div className="pt-24 pb-8 px-4 max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Order Management System</h1>
                    </div>
                </div>

                {/* Pending Orders Section */}
                {pendingOrders.length > 0 && (
                    <div className="mb-8">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">
                            📋 Pending Orders ({pendingOrders.length})
                        </h2>
                        <div className="space-y-4">
                            {pendingOrders.map((order) => (
                                <div key={order._id} className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-yellow-500">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900">
                                                Order #{order._id.slice(-6)}
                                            </h3>
                                            <p className="text-sm text-gray-500">
                                                Created: {formatTime(order.createdAt)}
                                            </p>
                                            {order.broadcastedAt && (
                                                <p className="text-sm text-blue-600 font-medium mt-1">
                                                    📢 Broadcasted: {formatTime(order.broadcastedAt)}
                                                    {order.totalNotificationsSent > 0 && (
                                                        <span className="ml-2">
                                                            (Sent to {order.totalNotificationsSent} delivery persons)
                                                        </span>
                                                    )}
                                                </p>
                                            )}
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColors[order.status]}`}>
                                            {order.status}
                                        </span>
                                    </div>

                                    <div className="space-y-2 mb-4">
                                        {order.items?.map((orderItem, index) => (
                                            <div key={index} className="flex justify-between text-gray-700">
                                                <span>
                                                    {orderItem.item?.name || "Item"} x {orderItem.quantity}
                                                </span>
                                                <span>{orderItem.price * orderItem.quantity}৳</span>
                                            </div>
                                        ))}
                                        {order.beverage?.name && (
                                            <div className="flex justify-between text-gray-700">
                                                <span>{order.beverage.name}</span>
                                                <span>{order.beverage.price}৳</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="border-t pt-4 mb-4">
                                        <div className="flex justify-between text-lg font-bold text-gray-900">
                                            <span>Total</span>
                                            <span>{order.total}৳</span>
                                        </div>
                                    </div>

                                    <div className="border-t pt-4 mb-4">
                                        <p className="text-sm text-gray-600">
                                            <strong>Customer:</strong> {order.user?.fullName}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            <strong>Phone:</strong> {order.deliveryLocation?.mobileNumber}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            <strong>Delivery Location:</strong> Room {order.deliveryLocation?.roomNumber}, Floor {order.deliveryLocation?.floor}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            <strong>Payment Method:</strong> {order.paymentMethod}
                                        </p>
                                    </div>

                                    <div className="border-t pt-4">
                                        {!order.broadcastedAt ? (
                                            <button
                                                onClick={() => handleBroadcastOrder(order._id)}
                                                disabled={broadcastingOrderId === order._id}
                                                className="w-full bg-[#ff4d2d] text-white px-6 py-3 rounded-lg font-medium hover:bg-[#e04324] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                            >
                                                {broadcastingOrderId === order._id ? (
                                                    <>
                                                        <ClipLoader size={16} color="white" />
                                                        Broadcasting...
                                                    </>
                                                ) : (
                                                    <>
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                                        </svg>
                                                        Broadcast Order to All Delivery Persons
                                                    </>
                                                )}
                                            </button>
                                        ) : (
                                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center">
                                                <p className="text-sm text-yellow-800">
                                                    ⏳ Waiting for delivery person to accept...
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {pendingOrders.length === 0 && (
                    <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                        <p className="text-gray-500 text-lg">No orders yet</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default OwnerOrders;
