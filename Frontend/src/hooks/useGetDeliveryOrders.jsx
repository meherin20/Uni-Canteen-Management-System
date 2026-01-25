import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { setDeliveryOrders, setLoading, setError } from "../redux/orderSlice";
import { serverUrl } from "../App";

const useGetDeliveryOrders = () => {
    const dispatch = useDispatch();
    const { userData } = useSelector((state) => state.user);

    useEffect(() => {
        const fetchOrders = async () => {
            if (!userData || userData.role !== "deliveryBoy") return;

            dispatch(setLoading(true));
            try {
                const response = await axios.get(`${serverUrl}/api/order/delivery-orders`, {
                    withCredentials: true
                });
                console.log("Delivery orders response:", response.data);
                dispatch(setDeliveryOrders(response.data));
                dispatch(setError(null));
            } catch (error) {
                console.error("Error fetching delivery orders:", error);
                dispatch(setError(error.response?.data?.message || "Failed to fetch orders"));
            } finally {
                dispatch(setLoading(false));
            }
        };

        fetchOrders();
        // Refresh every 10 seconds to get new delivery notifications
        const interval = setInterval(fetchOrders, 10000);
        return () => clearInterval(interval);
    }, [userData, dispatch]);
};

export default useGetDeliveryOrders;
