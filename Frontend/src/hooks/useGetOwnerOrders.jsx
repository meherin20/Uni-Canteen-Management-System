import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { setOwnerOrders, setLoading, setError } from "../redux/orderSlice";
import { serverUrl } from "../App";

const useGetOwnerOrders = () => {
    const dispatch = useDispatch();
    const { userData } = useSelector((state) => state.user);

    useEffect(() => {
        const fetchOrders = async () => {
            if (!userData || userData.role !== "owner") return;

            dispatch(setLoading(true));
            try {
                const response = await axios.get(`${serverUrl}/api/order/owner-orders`, {
                    withCredentials: true
                });
                dispatch(setOwnerOrders(response.data));
                dispatch(setError(null));
            } catch (error) {
                console.error("Error fetching owner orders:", error);
                dispatch(setError(error.response?.data?.message || "Failed to fetch orders"));
            } finally {
                dispatch(setLoading(false));
            }
        };

        fetchOrders();
        // Auto-refresh disabled - orders will only load on initial mount
    }, [userData, dispatch]);
};

export default useGetOwnerOrders;
