import { createSlice } from "@reduxjs/toolkit";

const cartSlice = createSlice({
    name: "cart",
    initialState: {
        cartData: null,
        isLoading: false,
        error: null
    },
    reducers: {
        setCartData: (state, action) => {
            state.cartData = action.payload;
        },
        setLoading: (state, action) => {
            state.isLoading = action.payload;
        },
        setError: (state, action) => {
            state.error = action.payload;
        },
        clearCart: (state) => {
            state.cartData = null;
        }
    }
});

export const { setCartData, setLoading, setError, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
