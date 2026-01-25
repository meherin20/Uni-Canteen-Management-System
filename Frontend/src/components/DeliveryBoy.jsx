import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { serverUrl } from "../App";
import { updateOrder, setDeliveryOrders } from "../redux/orderSlice";
import Nav from "../components/Nav";
import { ClipLoader } from "react-spinners";
import useGetDeliveryOrders from "../hooks/useGetDeliveryOrders";

const statusColors = {
    assigned: "bg-blue-100 text-blue-800",
    on_the_way: "bg-purple-100 text-purple-800",
    delivered: "bg-green-100 text-green-800",
    payment_confirmed: "bg-green-200 text-green-900"
};

const statusLabels = {
    assigned: "Assigned",
    on_the_way: "On the Way",
    delivered: "Delivered",
    payment_confirmed: "Payment Confirmed"
};

function DeliveryBoy() {
    useGetDeliveryOrders();
    const dispatch = useDispatch();
    const { deliveryOrders, deliveryNotifications, isLoading } = useSelector((state) => state.order);
    const [updatingOrderId, setUpdatingOrderId] = useState(null);
    const [acceptingOrderId, setAcceptingOrderId] = useState(null);
    const [decliningNotificationId, setDecliningNotificationId] = useState(null);

    const handleAcceptOrder = async (orderId) => {
        setAcceptingOrderId(orderId);
        try {
            const response = await axios.post(
                `${serverUrl}/api/order/accept/${orderId}`,
                {},
                { withCredentials: true }
            );
            dispatch(updateOrder(response.data));
            alert("✅ Order accepted successfully! You can now start delivery.");
            
            // Manually refresh orders without page reload
            try {
                const refreshResponse = await axios.get(`${serverUrl}/api/order/delivery-orders`, {
                    withCredentials: true
                });
                dispatch(setDeliveryOrders(refreshResponse.data));
            } catch (refreshError) {
                console.error("Error refreshing orders:", refreshError);
            }
        } catch (error) {
            console.error("Error accepting order:", error);
            const errorMessage = error.response?.data?.message || "Failed to accept order.";
            if (errorMessage.includes("already assigned") || errorMessage.includes("another delivery person")) {
                alert("⚠️ This order has already been accepted by another delivery person. Refreshing notifications...");
                // Manually refresh orders without page reload
                try {
                    const refreshResponse = await axios.get(`${serverUrl}/api/order/delivery-orders`, {
                        withCredentials: true
                    });
                    dispatch(setDeliveryOrders(refreshResponse.data));
                } catch (refreshError) {
                    console.error("Error refreshing orders:", refreshError);
                }
            } else {
                alert(`❌ ${errorMessage}`);
            }
        } finally {
            setAcceptingOrderId(null);
        }
    };

    const handleDeclineNotification = async (notificationId) => {
        if (!window.confirm("Are you sure you want to decline this delivery request? It will be removed from your notifications.")) {
            return;
        }

        setDecliningNotificationId(notificationId);
        try {
            await axios.post(
                `${serverUrl}/api/order/decline-notification/${notificationId}`,
                {},
                { withCredentials: true }
            );
            
            // Manually refresh orders to remove declined notification
            try {
                const refreshResponse = await axios.get(`${serverUrl}/api/order/delivery-orders`, {
                    withCredentials: true
                });
                dispatch(setDeliveryOrders(refreshResponse.data));
            } catch (refreshError) {
                console.error("Error refreshing orders:", refreshError);
            }
        } catch (error) {
            console.error("Error declining notification:", error);
            alert(error.response?.data?.message || "Failed to decline notification");
        } finally {
            setDecliningNotificationId(null);
        }
    };

    const handleStatusUpdate = async (orderId, newStatus) => {
        setUpdatingOrderId(orderId);
        try {
            const response = await axios.put(
                `${serverUrl}/api/order/update-status/${orderId}`,
                { status: newStatus },
                { withCredentials: true }
            );
            dispatch(updateOrder(response.data));
            
            // Show notification when order is delivered
            if (newStatus === "delivered") {
                alert("Order marked as delivered! The customer has been notified.");
            } else if (newStatus === "payment_confirmed") {
                alert("Payment confirmed! Order completed successfully.");
            }
        } catch (error) {
            console.error("Error updating order status:", error);
            alert(error.response?.data?.message || "Failed to update order status");
        } finally {
            setUpdatingOrderId(null);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#fff9f6] flex items-center justify-center">
                <ClipLoader size={50} color="#ff4d2d" />
            </div>
        );
    }

    const activeOrders = deliveryOrders?.filter(o => 
        ["assigned", "on_the_way"].includes(o.status)
    ) || [];
    const completedOrders = deliveryOrders?.filter(o => 
        ["delivered", "payment_confirmed"].includes(o.status)
    ) || [];

  return (
        <div className="min-h-screen bg-[#fff9f6] overflow-x-hidden">
            <Nav />
            <div className="pt-24 pb-8 px-4 max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-900">Delivery Dashboard</h1>
                    <div className="text-sm text-gray-500 flex items-center gap-2">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        Auto-refreshing every 10 seconds
                    </div>
                </div>

                {/* Notifications Section - Prominently Displayed */}
                {deliveryNotifications && deliveryNotifications.length > 0 && (
                    <div className="mb-8 animate-fade-in">
                        <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-lg p-4 mb-4 shadow-lg">
                            <h2 className="text-2xl font-bold flex items-center gap-3">
                                <span className="relative flex h-4 w-4">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-4 w-4 bg-white"></span>
                                </span>
                                🔔 New Delivery Requests ({deliveryNotifications.length})
                            </h2>
                            <p className="text-sm mt-1 opacity-90">Click "Accept" to claim the delivery. First come, first served!</p>
                        </div>
                        <div className="space-y-4">
                            {deliveryNotifications.map((notification) => {
                                const order = notification.order;
                                if (!order) return null;
                                
                                return (
                                    <div key={notification._id} className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl shadow-lg p-6 border-2 border-orange-300">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h3 className="text-xl font-bold text-gray-900">
                                                    Order #{order._id.slice(-6)}
                                                </h3>
                                                <p className="text-sm text-gray-600">
                                                    {order.shop?.name || "Kitchen"}
                                                </p>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    Received: {new Date(notification.createdAt).toLocaleString()}
                                                </p>
                                            </div>
                                            <span className="px-3 py-1 rounded-full text-sm font-semibold bg-orange-200 text-orange-800">
                                                New Request
                                            </span>
                                        </div>

                                        <div className="space-y-2 mb-4">
                                            <p className="font-semibold text-gray-900">Items:</p>
                                            {order.items?.map((orderItem, index) => (
                                                <div key={index} className="text-gray-700 pl-4">
                                                    • {orderItem.item?.name || "Item"} x {orderItem.quantity}
                                                </div>
                                            ))}
                                            {order.beverage?.name && (
                                                <div className="text-gray-700 pl-4">
                                                    • {order.beverage.name}
                                                </div>
                                            )}
                                        </div>

                                        <div className="border-t border-orange-200 pt-4 mb-4">
                                            <p className="text-lg font-bold text-gray-900">
                                                Total: {order.total}৳
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                Payment: {order.paymentMethod}
                                            </p>
                                        </div>

                                        <div className="border-t border-orange-200 pt-4 mb-4 bg-white rounded-lg p-4">
                                            <p className="font-bold text-lg text-gray-900 mb-3">Customer Details:</p>
                                            <div className="space-y-2">
                                                <p className="text-gray-800">
                                                    <span className="font-semibold">User Name:</span> {order.user?.fullName || "N/A"}
                                                </p>
                                                <p className="text-gray-800">
                                                    <span className="font-semibold">Contact Number:</span> {order.deliveryLocation?.mobileNumber || "N/A"}
                                                </p>
                                                <p className="text-gray-800">
                                                    <span className="font-semibold">Building/Address:</span> {order.deliveryLocation?.address || "UIU Campus"}
                                                </p>
                                                <p className="text-gray-800">
                                                    <span className="font-semibold">Room Number:</span> {order.deliveryLocation?.roomNumber || "N/A"}
                                                </p>
                                                <p className="text-gray-800">
                                                    <span className="font-semibold">Floor:</span> {order.deliveryLocation?.floor || "N/A"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleAcceptOrder(order._id)}
                                                disabled={acceptingOrderId === order._id || decliningNotificationId === notification._id}
                                                className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                                            >
                                                {acceptingOrderId === order._id ? (
                                                    <>
                                                        <ClipLoader size={16} color="white" />
                                                        Accepting...
                                                    </>
                                                ) : (
                                                    <>
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                        Accept
                                                    </>
                                                )}
                                            </button>
                                            <button
                                                onClick={() => handleDeclineNotification(notification._id)}
                                                disabled={acceptingOrderId === order._id || decliningNotificationId === notification._id}
                                                className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                                            >
                                                {decliningNotificationId === notification._id ? (
                                                    <>
                                                        <ClipLoader size={16} color="white" />
                                                        Removing...
                                                    </>
                                                ) : (
                                                    <>
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                        </svg>
                                                        Decline
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {activeOrders.length > 0 && (
                    <div className="mb-8">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">
                            Active Deliveries ({activeOrders.length})
                        </h2>
                        <div className="space-y-4">
                            {activeOrders.map((order) => (
                                <div key={order._id} className="bg-white rounded-xl shadow-lg p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900">
                                                Order #{order._id.slice(-6)}
                                            </h3>
                                            <p className="text-sm text-gray-500">
                                                {order.shop?.name || "Kitchen"}
                                            </p>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColors[order.status]}`}>
                                            {statusLabels[order.status]}
                                        </span>
                                    </div>

                                    <div className="space-y-2 mb-4">
                                        <p className="font-semibold text-gray-900">Items:</p>
                                        {order.items?.map((orderItem, index) => (
                                            <div key={index} className="text-gray-700 pl-4">
                                                • {orderItem.item?.name || "Item"} x {orderItem.quantity}
                                            </div>
                                        ))}
                                        {order.beverage?.name && (
                                            <div className="text-gray-700 pl-4">
                                                • {order.beverage.name}
                                            </div>
                                        )}
                                    </div>

                                    <div className="border-t pt-4 mb-4">
                                        <p className="text-lg font-bold text-gray-900">
                                            Total: {order.total}৳
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            Payment: {order.paymentMethod}
                                        </p>
                                    </div>

                                    <div className="border-t pt-4 mb-4 bg-gray-50 rounded-lg p-4">
                                        <p className="font-bold text-lg text-gray-900 mb-3">Customer Details:</p>
                                        <div className="space-y-2">
                                            <p className="text-gray-800">
                                                <span className="font-semibold">User Name:</span> {order.user?.fullName || "N/A"}
                                            </p>
                                            <p className="text-gray-800">
                                                <span className="font-semibold">Contact Number:</span> {order.deliveryLocation?.mobileNumber || "N/A"}
                                            </p>
                                            <p className="text-gray-800">
                                                <span className="font-semibold">Building/Address:</span> {order.deliveryLocation?.address || "UIU Campus"}
                                            </p>
                                            <p className="text-gray-800">
                                                <span className="font-semibold">Room Number:</span> {order.deliveryLocation?.roomNumber || "N/A"}
                                            </p>
                                            <p className="text-gray-800">
                                                <span className="font-semibold">Floor:</span> {order.deliveryLocation?.floor || "N/A"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="border-t pt-4 flex gap-2">
                                        {order.status === "assigned" && (
                                            <button
                                                onClick={() => handleStatusUpdate(order._id, "on_the_way")}
                                                disabled={updatingOrderId === order._id}
                                                className="flex-1 bg-[#ff4d2d] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#e04324] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                                            >
                                                {updatingOrderId === order._id ? (
                                                    <ClipLoader size={16} color="white" />
                                                ) : (
                                                    "Start Delivery"
                                                )}
                                            </button>
                                        )}
                                        {order.status === "on_the_way" && (
                                            <>
                                                <button
                                                    onClick={() => handleStatusUpdate(order._id, "delivered")}
                                                    disabled={updatingOrderId === order._id}
                                                    className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                                                >
                                                    {updatingOrderId === order._id ? (
                                                        <ClipLoader size={16} color="white" />
                                                    ) : (
                                                        "Delivered"
                                                    )}
                                                </button>
                                                {order.paymentMethod === "Cash on Delivery" && (
                                                    <button
                                                        onClick={() => handleStatusUpdate(order._id, "payment_confirmed")}
                                                        disabled={updatingOrderId === order._id}
                                                        className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                                                    >
                                                        {updatingOrderId === order._id ? (
                                                            <ClipLoader size={16} color="white" />
                                                        ) : (
                                                            "Confirm Payment"
                                                        )}
                                                    </button>
                                                )}
                                            </>
                                        )}
                                        {order.status === "delivered" && order.paymentMethod === "Cash on Delivery" && (
                                            <button
                                                onClick={() => handleStatusUpdate(order._id, "payment_confirmed")}
                                                disabled={updatingOrderId === order._id}
                                                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                                            >
                                                {updatingOrderId === order._id ? (
                                                    <ClipLoader size={16} color="white" />
                                                ) : (
                                                    "Confirm Payment Received"
                                                )}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {completedOrders.length > 0 && (
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">
                            Completed Deliveries ({completedOrders.length})
                        </h2>
                        <div className="space-y-4">
                            {completedOrders.map((order) => (
                                <div key={order._id} className="bg-white rounded-xl shadow-lg p-6">
                                    <div className="flex justify-between items-start">
    <div>
                                            <h3 className="text-lg font-bold text-gray-900">
                                                Order #{order._id.slice(-6)}
                                            </h3>
                                            <p className="text-sm text-gray-500">
                                                {order.shop?.name || "Kitchen"}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                {new Date(order.createdAt).toLocaleString()}
                                            </p>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColors[order.status]}`}>
                                            {statusLabels[order.status]}
                                        </span>
                                    </div>
                                    <div className="mt-4">
                                        <p className="text-gray-700">Total: {order.total}৳</p>
                                        <p className="text-sm text-gray-500">
                                            Customer: {order.user?.fullName}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {(!deliveryOrders || deliveryOrders.length === 0) && (!deliveryNotifications || deliveryNotifications.length === 0) && (
                    <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                        <div className="mb-4">
                            <svg className="w-16 h-16 mx-auto text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                            </svg>
                        </div>
                        <p className="text-gray-500 text-lg font-semibold">No delivery requests at the moment</p>
                        <p className="text-gray-400 mt-2">You will see broadcasted delivery requests here when owners send them.</p>
                        <div className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-400">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                            </span>
                            Auto-refreshing every 10 seconds to check for new requests
                        </div>
                    </div>
                )}
            </div>
    </div>
    );
}

export default DeliveryBoy;
