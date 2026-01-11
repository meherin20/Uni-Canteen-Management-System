import React, { useEffect } from 'react';
import { serverUrl } from '../App';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { setMyShopData } from '../redux/ownerSlice';

function useGetMyShop() {
    const dispatch = useDispatch();
    const { userData } = useSelector((state) => state.user);
    
    useEffect(() => {
        if (!userData || userData.role !== "owner") return;
        
        const fetchShop = async () => {
            try {
                const result = await axios.get(
                    `${serverUrl}/api/shop/my-shop`,
                    { withCredentials: true }
                  );
                  dispatch(setMyShopData(result.data));
            } catch (error) {
                // Shop might not exist yet, which is fine
                    console.log(error);
            }
        }
        fetchShop();

    }, [userData, dispatch]);
};

export default useGetMyShop;