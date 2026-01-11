import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { setShopsInMyCity } from "../redux/userSlice";
import { serverUrl } from "../App";

const useGetAllShops = () => {
    const dispatch = useDispatch();
    const { userData } = useSelector((state) => state.user);

    useEffect(() => {
        const fetchShops = async () => {
            if (!userData || userData.role !== "user") return;

            try {
                // Fetch shops from UIU Campus (all kitchens are in the same location)
                const result = await axios.get(
                    `${serverUrl}/api/shop/get-by-city/UIU Campus`,
                    { withCredentials: true }
                );
                dispatch(setShopsInMyCity(result.data));
            } catch (error) {
                console.error("Error fetching shops:", error);
            }
        };

        fetchShops();
    }, [userData, dispatch]);
};

export default useGetAllShops;
