import express from "express";
import isAuth from "../middlewares/isAuth.js";
import {
    placeOrder,
    getUserOrders,
    getOwnerOrders,
    getDeliveryPersonOrders,
    assignDeliveryPerson,
    updateOrderStatus,
    getOrderById,
    getDeliveryPersons
} from "../controllers/order.controllers.js";

const orderRouter = express.Router();

orderRouter.post("/place", isAuth, placeOrder);
orderRouter.get("/my-orders", isAuth, getUserOrders);
orderRouter.get("/owner-orders", isAuth, getOwnerOrders);
orderRouter.get("/delivery-orders", isAuth, getDeliveryPersonOrders);
orderRouter.post("/assign/:orderId", isAuth, assignDeliveryPerson);
orderRouter.put("/update-status/:orderId", isAuth, updateOrderStatus);
orderRouter.get("/:orderId", isAuth, getOrderById);
orderRouter.get("/delivery-persons/list", isAuth, getDeliveryPersons);

export default orderRouter;
