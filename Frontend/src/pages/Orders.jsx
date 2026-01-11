import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { serverUrl } from "../App";
import { setUserOrders } from "../redux/orderSlice";
import Nav from "../components/Nav";
import { ClipLoader } from "react-spinners";
import useGetUserOrders from "../hooks/useGetUserOrders";

const statusColors = {
    pending: "bg-yellow-100 text-yellow-800",
    assigned: "bg-blue-100 text-blue-800",
    on_the_way: "bg-purple-100 text-purple-800",
    delivered: "bg-green-100 text-green-800",
    payment_confirmed: "bg-green-200 text-green-900",
    cancelled: "bg-red-100 text-red-800"
};

const statusLabels = {
    pending: "Pending",
    assigned: "Assigned",
    on_the_way: "On the Way",
    delivered: "Delivered",
    payment_confirmed: "Payment Confirmed",
    cancelled: "Cancelled"
};

function Orders() {
    useGetUserOrders();
    const { userOrders, isLoading } = useSelector((state) => state.order);
    const [previousOrders, setPreviousOrders] = useState([]);

    // Check for newly delivered orders and show notification
    useEffect(() => {
        if (userOrders && previousOrders.length > 0) {
            userOrders.forEach((order) => {
                const prevOrder = previousOrders.find((o) => o._id === order._id);
                if (prevOrder && prevOrder.status !== "delivered" && order.status === "delivered") {
                    alert("Your order has been delivered!");
                }
            });
        }
        if (userOrders) {
            setPreviousOrders(userOrders);
        }
    }, [userOrders]);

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
            <div className="pt-24 pb-8 px-4 max-w-6xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">My Orders</h1>
                
                {userOrders && userOrders.length > 0 ? (
                    <div className="space-y-4">
                        {userOrders.map((order) => (
                            <div key={order._id} className="bg-white rounded-xl shadow-lg p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900">
                                            {order.shop?.name || "Kitchen"}
                                        </h3>
                                        <p className="text-sm text-gray-500">
                                            Order #{order._id.slice(-6)}
                                        </p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColors[order.status] || statusColors.pending}`}>
                                        {statusLabels[order.status] || order.status}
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

                                <div className="border-t pt-4 space-y-1">
                                    <div className="flex justify-between text-gray-600">
                                        <span>Subtotal</span>
                                        <span>{order.subtotal}৳</span>
                                    </div>
                                    <div className="flex justify-between text-gray-600">
                                        <span>Delivery Charge</span>
                                        <span>{order.deliveryCharge}৳</span>
                                    </div>
                                    <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t">
                                        <span>Total</span>
                                        <span>{order.total}৳</span>
                                    </div>
                                </div>

                                <div className="mt-4 pt-4 border-t">
                                    <p className="text-sm text-gray-600">
                                        <strong>Delivery Location:</strong> Room {order.deliveryLocation?.roomNumber}, Floor {order.deliveryLocation?.floor}
                                    </p>
                                    <p className="text-sm text-gray-600">
                                        <strong>Payment Method:</strong> {order.paymentMethod}
                                    </p>
                                    {order.deliveryPerson && (
                                        <p className="text-sm text-gray-600 mt-2">
                                            <strong>Delivery Person:</strong> {order.deliveryPerson?.fullName}
                                        </p>
                                    )}
                                </div>

                                <p className="text-xs text-gray-400 mt-4">
                                    Ordered on {new Date(order.createdAt).toLocaleString()}
                                </p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                        <p className="text-gray-500 text-lg">No orders yet</p>
                        <p className="text-gray-400 mt-2">Start ordering from your favorite kitchens!</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Orders;
