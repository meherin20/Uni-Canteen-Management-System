import React, { useState } from "react";
import { FaMapMarkerAlt } from "react-icons/fa";

function DeliveryPersonMap({ deliveryPersons, onSelectDeliveryPerson, selectedOrderId }) {
    // For now, using a simple grid layout to show delivery persons
    // This can be replaced with Google Maps or Mapbox integration later
    
    return (
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center gap-2 mb-4">
                <FaMapMarkerAlt className="text-[#ff4d2d] text-xl" />
                <h3 className="text-lg font-bold text-gray-900">Delivery Persons Location</h3>
            </div>
            
            {deliveryPersons.length > 0 ? (
                <div className="space-y-3">
                    {deliveryPersons.map((dp) => (
                        <div
                            key={dp._id}
                            onClick={() => onSelectDeliveryPerson && onSelectDeliveryPerson(dp._id)}
                            className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                                selectedOrderId === dp._id
                                    ? "border-[#ff4d2d] bg-gradient-to-r from-[#ff4d2d]/10 to-[#ff6b4d]/10"
                                    : "border-gray-200 hover:border-[#ff4d2d]/50 hover:bg-gray-50"
                            }`}
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-semibold text-gray-900">{dp.fullName}</p>
                                    <p className="text-sm text-gray-600">{dp.mobileNumber}</p>
                                </div>
                                <div className="flex items-center gap-2 text-[#ff4d2d]">
                                    <FaMapMarkerAlt />
                                    <span className="text-xs font-medium">Available</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-8 text-gray-500">
                    <FaMapMarkerAlt className="mx-auto text-4xl text-gray-300 mb-2" />
                    <p>No delivery persons available</p>
                </div>
            )}
            
            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-xs text-blue-700">
                    <strong>Note:</strong> Map view will show real-time locations. For now, select from the list above.
                </p>
            </div>
        </div>
    );
}

export default DeliveryPersonMap;
