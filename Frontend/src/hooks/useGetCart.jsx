import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { setCartData, setLoading, setError } from "../redux/cartSlice";
import { serverUrl } from "../App";

const useGetCart = () => {
    const dispatch = useDispatch();
    const { userData } = useSelector((state) => state.user);

    useEffect(() => {
        const fetchCart = async () => {
            if (!userData) return;

            dispatch(setLoading(true));
            try {
                const response = await axios.get(`${serverUrl}/api/cart`, {
                    withCredentials: true
                });
                dispatch(setCartData(response.data));
                dispatch(setError(null));
            } catch (error) {
                console.error("Error fetching cart:", error);
                dispatch(setError(error.response?.data?.message || "Failed to fetch cart"));
            } finally {
                dispatch(setLoading(false));
            }
        };

        fetchCart();
    }, [userData, dispatch]);
};

export default useGetCart;
