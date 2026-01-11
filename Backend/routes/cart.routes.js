import express from "express";
import isAuth from "../middlewares/isAuth.js";
import {
    getCart,
    addToCart,
    removeFromCart,
    updateCartItemQuantity,
    clearCart,
    updateBeverage
} from "../controllers/cart.controllers.js";

const cartRouter = express.Router();

cartRouter.get("/", isAuth, getCart);
cartRouter.post("/add", isAuth, addToCart);
cartRouter.delete("/remove/:itemId", isAuth, removeFromCart);
cartRouter.put("/update-quantity/:itemId", isAuth, updateCartItemQuantity);
cartRouter.delete("/clear", isAuth, clearCart);
cartRouter.put("/beverage", isAuth, updateBeverage);

export default cartRouter;
