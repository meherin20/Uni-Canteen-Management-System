import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { serverUrl } from "../App";
import { updateOrder } from "../redux/orderSlice";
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
    const { deliveryOrders, isLoading } = useSelector((state) => state.order);
    const [updatingOrderId, setUpdatingOrderId] = useState(null);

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
                <h1 className="text-3xl font-bold text-gray-900 mb-6">Delivery Dashboard</h1>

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

                {deliveryOrders?.length === 0 && (
                    <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                        <p className="text-gray-500 text-lg">No assigned deliveries</p>
                        <p className="text-gray-400 mt-2">You will see orders here when they are assigned to you.</p>
                    </div>
                )}
            </div>
    </div>
    );
}

export default DeliveryBoy;
