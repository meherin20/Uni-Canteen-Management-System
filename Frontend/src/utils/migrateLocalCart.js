import axios from "axios";
import { serverUrl } from "../App";

/**
 * Migrate local cart (from localStorage) to server cart when user logs in
 */
export const migrateLocalCartToServer = async (dispatch, setCartData) => {
    try {
        const localCart = localStorage.getItem('localCart');
        if (!localCart) return;

        const cart = JSON.parse(localCart);
        if (!cart.items || cart.items.length === 0) {
            localStorage.removeItem('localCart');
            return;
        }

        // Get current server cart
        const serverCartResponse = await axios.get(`${serverUrl}/api/cart`, {
            withCredentials: true
        });
        const serverCart = serverCartResponse.data;

        // If server cart has items from different shop, clear local cart
        if (serverCart.shop && cart.items.length > 0) {
            const firstLocalItem = cart.items[0];
            // Check if local cart items belong to same shop (we'll need shop info)
            // For now, just add items to server cart
        }

        // Add all local cart items to server cart
        for (const localItem of cart.items) {
            try {
                await axios.post(
                    `${serverUrl}/api/cart/add`,
                    { itemId: localItem.itemId || localItem.item._id, quantity: localItem.quantity },
                    { withCredentials: true }
                );
            } catch (error) {
                console.error("Error migrating cart item:", error);
            }
        }

        // Clear local cart
        localStorage.removeItem('localCart');

        // Refresh server cart
        const updatedCart = await axios.get(`${serverUrl}/api/cart`, {
            withCredentials: true
        });
        dispatch(setCartData(updatedCart.data));
    } catch (error) {
        console.error("Error migrating cart:", error);
    }
};
