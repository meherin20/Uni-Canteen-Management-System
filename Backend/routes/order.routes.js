import express from "express";
import isAuth from "../middlewares/isAuth.js";
import {
    placeOrder,
    getUserOrders,
    getOwnerOrders,
    getDeliveryPersonOrders,
    assignDeliveryPerson,
    broadcastOrder,
    acceptOrder,
    declineNotification,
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
orderRouter.post("/broadcast/:orderId", isAuth, broadcastOrder);
orderRouter.post("/accept/:orderId", isAuth, acceptOrder);
orderRouter.post("/decline-notification/:notificationId", isAuth, declineNotification);
orderRouter.put("/update-status/:orderId", isAuth, updateOrderStatus);
orderRouter.get("/:orderId", isAuth, getOrderById);
orderRouter.get("/delivery-persons/list", isAuth, getDeliveryPersons);

export default orderRouter;
