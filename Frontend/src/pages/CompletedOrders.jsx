import React from "react";
import { useSelector } from "react-redux";
import Nav from "../components/Nav";
import { ClipLoader } from "react-spinners";
import useGetOwnerOrders from "../hooks/useGetOwnerOrders";

const statusColors = {
    delivered: "bg-green-100 text-green-800",
    payment_confirmed: "bg-green-200 text-green-900"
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

function CompletedOrders() {
    useGetOwnerOrders();
    const { ownerOrders, isLoading } = useSelector((state) => state.order);

    const completedOrders = ownerOrders?.filter(o => 
        o.status === "delivered" || o.status === "payment_confirmed"
    ) || [];

    if (isLoading) {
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
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Completed Orders</h1>
                        <p className="text-sm text-gray-500 mt-1">
                            Orders that have been delivered and payment confirmed
                        </p>
                    </div>
                </div>

                {completedOrders.length > 0 ? (
                    <div className="space-y-4">
                        {completedOrders.map((order) => {
                            const acceptedNotification = order.acceptedNotification;
                            const timeToAccept = acceptedNotification && order.broadcastedAt
                                ? getTimeDifference(order.broadcastedAt, acceptedNotification.acceptedAt)
                                : null;
                            const timeToDeliver = order.assignedAt && order.deliveredAt
                                ? getTimeDifference(order.assignedAt, order.deliveredAt)
                                : null;
                            const totalTime = order.createdAt && order.deliveredAt
                                ? getTimeDifference(order.createdAt, order.deliveredAt)
                                : null;

                            return (
                                <div key={order._id} className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900">
                                                Order #{order._id.slice(-6)}
                                            </h3>
                                            <p className="text-sm text-gray-500">
                                                Created: {formatTime(order.createdAt)}
                                            </p>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColors[order.status]}`}>
                                            {order.status === "delivered" ? "Delivered" : "Payment Confirmed"}
                                        </span>
                                    </div>

                                    {/* Complete Timeline */}
                                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                                        <h4 className="font-semibold text-gray-800 mb-3">📊 Complete Order Timeline</h4>
                                        <div className="space-y-2 text-sm">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Order Created:</span>
                                                <span className="font-medium">{formatTime(order.createdAt)}</span>
                                            </div>
                                            {order.broadcastedAt && (
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">📢 Broadcasted:</span>
                                                    <span className="font-medium text-blue-600">{formatTime(order.broadcastedAt)}</span>
                                                </div>
                                            )}
                                            {acceptedNotification && (
                                                <>
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-600">✅ Accepted by:</span>
                                                        <span className="font-medium text-green-600">
                                                            {acceptedNotification.deliveryPerson?.fullName || "Unknown"}
                                                        </span>
                                                    </div>
                                                    {timeToAccept && (
                                                        <div className="flex justify-between">
                                                            <span className="text-gray-600">⏱️ Time to Accept:</span>
                                                            <span className="font-medium text-green-600">{timeToAccept}</span>
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                            {order.assignedAt && (
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">🚚 Assigned At:</span>
                                                    <span className="font-medium">{formatTime(order.assignedAt)}</span>
                                                </div>
                                            )}
                                            {order.onTheWayAt && (
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">📍 Started Delivery:</span>
                                                    <span className="font-medium text-purple-600">{formatTime(order.onTheWayAt)}</span>
                                                </div>
                                            )}
                                            {order.deliveredAt && (
                                                <>
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-600">✅ Delivered At:</span>
                                                        <span className="font-medium text-green-600">{formatTime(order.deliveredAt)}</span>
                                                    </div>
                                                    {timeToDeliver && (
                                                        <div className="flex justify-between">
                                                            <span className="text-gray-600">⏱️ Delivery Time:</span>
                                                            <span className="font-medium text-green-600">{timeToDeliver}</span>
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                            {order.paymentConfirmedAt && (
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">💳 Payment Confirmed:</span>
                                                    <span className="font-medium text-green-700">{formatTime(order.paymentConfirmedAt)}</span>
                                                </div>
                                            )}
                                            {totalTime && (
                                                <div className="flex justify-between border-t pt-2 mt-2">
                                                    <span className="text-gray-800 font-semibold">⏱️ Total Order Time:</span>
                                                    <span className="font-bold text-green-700">{totalTime}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Delivery Person Info */}
                                    {order.deliveryPerson && (
                                        <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
                                            <p className="text-sm">
                                                <strong className="text-green-800">Delivery Person:</strong>{" "}
                                                <span className="text-green-700">{order.deliveryPerson?.fullName || "Unknown"}</span>
                                            </p>
                                        </div>
                                    )}

                                    {/* Order Summary */}
                                    <div className="border-t pt-4">
                                        <div className="flex justify-between text-lg font-bold text-gray-900 mb-2">
                                            <span>Total</span>
                                            <span>{order.total}৳</span>
                                        </div>
                                        <p className="text-sm text-gray-600">
                                            <strong>Customer:</strong> {order.user?.fullName} • {order.deliveryLocation?.mobileNumber}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            <strong>Payment:</strong> {order.paymentMethod}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                        <p className="text-gray-500 text-lg">No completed orders yet</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default CompletedOrders;
