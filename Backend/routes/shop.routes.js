import express from "express";
import { createEditShop, getMyShop, getShopByCity, getAllShops } from "../controllers/shop.controllers.js";
import isAuth from "../middlewares/isAuth.js";
import { upload } from "../middlewares/multer.js";




const shopRouter = express.Router();

shopRouter.post("/create-edit",isAuth,upload.single("image"),createEditShop)
shopRouter.get("/my-shop",isAuth,getMyShop)
shopRouter.get("/get-by-city/:city",isAuth,getShopByCity)
shopRouter.get("/all",isAuth,getAllShops)

export default shopRouter;