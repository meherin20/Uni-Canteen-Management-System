import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { serverUrl } from "../App";
import { setOwnerOrders, updateOrder } from "../redux/orderSlice";
import Nav from "../components/Nav";
import { ClipLoader } from "react-spinners";
import useGetOwnerOrders from "../hooks/useGetOwnerOrders";
import DeliveryPersonMap from "../components/DeliveryPersonMap";

const statusColors = {
    pending: "bg-yellow-100 text-yellow-800",
    assigned: "bg-blue-100 text-blue-800",
    on_the_way: "bg-purple-100 text-purple-800",
    delivered: "bg-green-100 text-green-800",
    payment_confirmed: "bg-green-200 text-green-900",
    cancelled: "bg-red-100 text-red-800"
};

function OwnerOrders() {
    useGetOwnerOrders();
    const dispatch = useDispatch();
    const { ownerOrders, isLoading } = useSelector((state) => state.order);
    const [deliveryPersons, setDeliveryPersons] = useState([]);
    const [assigningOrderId, setAssigningOrderId] = useState(null);
    const [selectedDeliveryPerson, setSelectedDeliveryPerson] = useState({});
    const [showMap, setShowMap] = useState(false);
    const [mapSelectedOrderId, setMapSelectedOrderId] = useState(null);

    useEffect(() => {
        const fetchDeliveryPersons = async () => {
            try {
                const response = await axios.get(`${serverUrl}/api/order/delivery-persons/list`, {
                    withCredentials: true
                });
                setDeliveryPersons(response.data);
            } catch (error) {
                console.error("Error fetching delivery persons:", error);
            }
        };
        fetchDeliveryPersons();
    }, []);

    const handleAssignDeliveryPerson = async (orderId, deliveryPersonId = null) => {
        const dpId = deliveryPersonId || selectedDeliveryPerson[orderId];
        if (!dpId) {
            alert("Please select a delivery person");
            return;
        }

        setAssigningOrderId(orderId);
        try {
            const response = await axios.post(
                `${serverUrl}/api/order/assign/${orderId}`,
                { deliveryPersonId: dpId },
                { withCredentials: true }
            );
            dispatch(updateOrder(response.data));
            setSelectedDeliveryPerson({ ...selectedDeliveryPerson, [orderId]: "" });
            setShowMap(false);
            setMapSelectedOrderId(null);
        } catch (error) {
            console.error("Error assigning delivery person:", error);
            alert(error.response?.data?.message || "Failed to assign delivery person");
        } finally {
            setAssigningOrderId(null);
        }
    };
    
    const handleMapSelect = (orderId) => {
        setMapSelectedOrderId(orderId);
        setShowMap(true);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#fff9f6] flex items-center justify-center">
                <ClipLoader size={50} color="#ff4d2d" />
            </div>
        );
    }

    const pendingOrders = ownerOrders?.filter(o => o.status === "pending") || [];
    const otherOrders = ownerOrders?.filter(o => o.status !== "pending") || [];

    return (
        <div className="min-h-screen bg-[#fff9f6]">
            <Nav />
            <div className="pt-24 pb-8 px-4 max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-900">Incoming Orders</h1>
                    {showMap && (
                        <button
                            onClick={() => {
                                setShowMap(false);
                                setMapSelectedOrderId(null);
                            }}
                            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                        >
                            Close Map
                        </button>
                    )}
                </div>
                
                {showMap && mapSelectedOrderId && (
                    <div className="mb-6">
                        <DeliveryPersonMap
                            deliveryPersons={deliveryPersons}
                            onSelectDeliveryPerson={(dpId) => handleAssignDeliveryPerson(mapSelectedOrderId, dpId)}
                            selectedOrderId={mapSelectedOrderId}
                        />
                    </div>
                )}

                {pendingOrders.length > 0 && (
                    <div className="mb-8">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Pending Orders ({pendingOrders.length})</h2>
                        <div className="space-y-4">
                            {pendingOrders.map((order) => (
                                <div key={order._id} className="bg-white rounded-xl shadow-lg p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900">
                                                Order #{order._id.slice(-6)}
                                            </h3>
                                            <p className="text-sm text-gray-500">
                                                {new Date(order.createdAt).toLocaleString()}
                                            </p>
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
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Assign Delivery Person
                                        </label>
                                        <div className="flex gap-2 mb-2">
                                            <button
                                                onClick={() => handleMapSelect(order._id)}
                                                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                                                </svg>
                                                View Map & Select
                                            </button>
                                        </div>
                                        <div className="flex gap-2">
                                            <select
                                                value={selectedDeliveryPerson[order._id] || ""}
                                                onChange={(e) => setSelectedDeliveryPerson({
                                                    ...selectedDeliveryPerson,
                                                    [order._id]: e.target.value
                                                })}
                                                className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]"
                                            >
                                                <option value="">Or select from list</option>
                                                {deliveryPersons.map((dp) => (
                                                    <option key={dp._id} value={dp._id}>
                                                        {dp.fullName} - {dp.mobileNumber}
                                                    </option>
                                                ))}
                                            </select>
                                            <button
                                                onClick={() => handleAssignDeliveryPerson(order._id)}
                                                disabled={assigningOrderId === order._id || !selectedDeliveryPerson[order._id]}
                                                className="bg-[#ff4d2d] text-white px-6 py-2 rounded-lg font-medium hover:bg-[#e04324] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                            >
                                                {assigningOrderId === order._id ? (
                                                    <ClipLoader size={16} color="white" />
                                                ) : (
                                                    "Assign"
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {otherOrders.length > 0 && (
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Other Orders</h2>
                        <div className="space-y-4">
                            {otherOrders.map((order) => (
                                <div key={order._id} className="bg-white rounded-xl shadow-lg p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-lg font-bold text-gray-900">
                                                Order #{order._id.slice(-6)}
                                            </h3>
                                            <p className="text-sm text-gray-500">
                                                {new Date(order.createdAt).toLocaleString()}
                                            </p>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColors[order.status]}`}>
                                            {order.status}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <p className="text-gray-700">Total: {order.total}৳</p>
                                            {order.deliveryPerson && (
                                                <p className="text-sm text-gray-500">
                                                    Delivery: {order.deliveryPerson?.fullName}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {ownerOrders?.length === 0 && (
                    <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                        <p className="text-gray-500 text-lg">No orders yet</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default OwnerOrders;
