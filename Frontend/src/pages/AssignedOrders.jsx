import React from "react";
import { useSelector } from "react-redux";
import Nav from "../components/Nav";
import { ClipLoader } from "react-spinners";
import useGetOwnerOrders from "../hooks/useGetOwnerOrders";

const statusColors = {
    assigned: "bg-blue-100 text-blue-800",
    on_the_way: "bg-purple-100 text-purple-800"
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

function AssignedOrders() {
    useGetOwnerOrders();
    const { ownerOrders, isLoading } = useSelector((state) => state.order);

    const assignedOrders = ownerOrders?.filter(o => 
        o.status === "assigned" || o.status === "on_the_way"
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
                        <h1 className="text-3xl font-bold text-gray-900">Assigned Orders</h1>
                        <p className="text-sm text-gray-500 mt-1">
                            Orders currently assigned to delivery persons
                        </p>
                    </div>
                </div>

                {assignedOrders.length > 0 ? (
                    <div className="space-y-4">
                        {assignedOrders.map((order) => {
                            const acceptedNotification = order.acceptedNotification;
                            const timeToAccept = acceptedNotification && order.broadcastedAt
                                ? getTimeDifference(order.broadcastedAt, acceptedNotification.acceptedAt)
                                : null;
                            const timeSinceAssigned = order.assignedAt
                                ? getTimeDifference(order.assignedAt, new Date())
                                : null;

                            return (
                                <div key={order._id} className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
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
                                            {order.status === "assigned" ? "Assigned" : "On The Way"}
                                        </span>
                                    </div>

                                    {/* Order Timeline */}
                                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                                        <h4 className="font-semibold text-gray-800 mb-3">📊 Order Timeline</h4>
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
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-600">⏱️ Time to Accept:</span>
                                                        <span className="font-medium text-green-600">
                                                            {timeToAccept || "N/A"}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-600">Accepted At:</span>
                                                        <span className="font-medium">{formatTime(acceptedNotification.acceptedAt)}</span>
                                                    </div>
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
                                            {timeSinceAssigned && (
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">⏳ Time Since Assigned:</span>
                                                    <span className="font-medium">{timeSinceAssigned}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Delivery Person Info */}
                                    {order.deliveryPerson && (
                                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                                            <p className="text-sm">
                                                <strong className="text-blue-800">Delivery Person:</strong>{" "}
                                                <span className="text-blue-700">{order.deliveryPerson?.fullName || "Unknown"}</span>
                                            </p>
                                            {order.deliveryPerson?.email && (
                                                <p className="text-xs text-blue-600 mt-1">
                                                    {order.deliveryPerson.email}
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {/* Order Details */}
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

                                    <div className="border-t pt-4">
                                        <p className="text-sm text-gray-600">
                                            <strong>Customer:</strong> {order.user?.fullName} • {order.deliveryLocation?.mobileNumber}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            <strong>Location:</strong> Room {order.deliveryLocation?.roomNumber}, Floor {order.deliveryLocation?.floor}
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
                        <p className="text-gray-500 text-lg">No assigned orders at the moment</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AssignedOrders;
