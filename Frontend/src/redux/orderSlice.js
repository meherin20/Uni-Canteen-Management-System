import { createSlice } from "@reduxjs/toolkit";

const orderSlice = createSlice({
    name: "order",
    initialState: {
        userOrders: [],
        ownerOrders: [],
        deliveryOrders: [],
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
            state.deliveryOrders = action.payload;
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
    addOrder, 
    updateOrder,
    setLoading, 
    setError 
} = orderSlice.actions;
export default orderSlice.reducer;
