import React, { useEffect } from "react";
import { serverUrl } from "../App";
import { useDispatch, useSelector } from "react-redux";
import {
  setCurrentAddress,
  setCurrentCity,
  setCurrentState,
  setUserData,
} from "../redux/userSlice";
import axios from "axios";

function useGetCity() {
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);
  const apikey = import.meta.env.VITE_GEOAPIKEY;
  useEffect(() => {
    // For UIU campus, set default location
    if (userData?.role === "user") {
      dispatch(setCurrentCity("UIU Campus"));
      dispatch(setCurrentState("Dhaka"));
      dispatch(setCurrentAddress("Ground Floor, UIU Food Court"));
      return;
    }
    
    // For owners, use geolocation if available
    if (navigator.geolocation && apikey) {
    navigator.geolocation.getCurrentPosition(async (position) => {
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;
        try {
      const result = await axios.get(
        `https://api.geoapify.com/v1/geocode/reverse?lat=${latitude}&lon=${longitude}&format=json&apiKey=${apikey}`
      );
      dispatch(setCurrentCity(result?.data?.results[0].city));
      dispatch(setCurrentState(result?.data?.results[0].state));
          dispatch(setCurrentAddress(result?.data?.results[0].address_line2 || result?.data?.results[0].address_line1));
        } catch (error) {
          console.error("Error fetching location:", error);
        }
    });
    }
  }, [userData, dispatch, apikey]);
}

export default useGetCity;
