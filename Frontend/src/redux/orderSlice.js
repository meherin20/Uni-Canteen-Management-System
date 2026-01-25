import { createSlice } from "@reduxjs/toolkit";

const orderSlice = createSlice({
    name: "order",
    initialState: {
        userOrders: [],
        ownerOrders: [],
        deliveryOrders: [],
        deliveryNotifications: [],
        isLoading: false,
        error: null
    },
    reducers: {
        setUserOrders: (state, action) => {
            state.userOrders = action.payload;
        },
        setOwnerOrders: (state, action) => {
            state.ownerOrders = action.payload;
        },
        setDeliveryOrders: (state, action) => {
            // Handle new response format with assignedOrders and notifications
            if (action.payload.assignedOrders) {
                state.deliveryOrders = action.payload.assignedOrders;
                state.deliveryNotifications = action.payload.notifications || [];
            } else {
                // Fallback for old format
                state.deliveryOrders = action.payload;
                state.deliveryNotifications = [];
            }
        },
        setDeliveryNotifications: (state, action) => {
            state.deliveryNotifications = action.payload;
        },
        addOrder: (state, action) => {
            state.userOrders.unshift(action.payload);
        },
        updateOrder: (state, action) => {
            const updatedOrder = action.payload;
            const index = state.userOrders.findIndex(order => order._id === updatedOrder._id);
            if (index !== -1) {
                state.userOrders[index] = updatedOrder;
            }
            
            const ownerIndex = state.ownerOrders.findIndex(order => order._id === updatedOrder._id);
            if (ownerIndex !== -1) {
                state.ownerOrders[ownerIndex] = updatedOrder;
            }
            
            const deliveryIndex = state.deliveryOrders.findIndex(order => order._id === updatedOrder._id);
            if (deliveryIndex !== -1) {
                state.deliveryOrders[deliveryIndex] = updatedOrder;
            }
        },
        setLoading: (state, action) => {
            state.isLoading = action.payload;
        },
        setError: (state, action) => {
            state.error = action.payload;
        }
    }
});

export const { 
    setUserOrders, 
    setOwnerOrders, 
    setDeliveryOrders,
    setDeliveryNotifications,
    addOrder, 
    updateOrder,
    setLoading, 
    setError 
} = orderSlice.actions;
export default orderSlice.reducer;
