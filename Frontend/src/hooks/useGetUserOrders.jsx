import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { setUserOrders, setLoading, setError } from "../redux/orderSlice";
import { serverUrl } from "../App";

const useGetUserOrders = () => {
    const dispatch = useDispatch();
    const { userData } = useSelector((state) => state.user);

    useEffect(() => {
        const fetchOrders = async () => {
            if (!userData || userData.role !== "user") return;

            dispatch(setLoading(true));
            try {
                const response = await axios.get(`${serverUrl}/api/order/my-orders`, {
                    withCredentials: true
                });
                dispatch(setUserOrders(response.data));
                dispatch(setError(null));
            } catch (error) {
                console.error("Error fetching orders:", error);
                dispatch(setError(error.response?.data?.message || "Failed to fetch orders"));
            } finally {
                dispatch(setLoading(false));
            }
        };

        fetchOrders();
        // Refresh every 30 seconds for status updates (reduced from 5s for better performance)
        const interval = setInterval(() => {
            if (userData && userData.role === "user") {
                fetchOrders();
            }
        }, 30000);
        return () => clearInterval(interval);
    }, [userData, dispatch]);
};

export default useGetUserOrders;
