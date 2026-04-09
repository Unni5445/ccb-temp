import express from "express";
import ShopController from "../controller/shop.controller";
import upload from "../middleware/upload";
import multer from 'multer';

const router = express.Router();
const fields = [
  { name: "shopPhoto", maxCount: 1 },
  { name: "commercialAgree", maxCount: 1 },
  { name: "gstCertificate", maxCount: 1 },
  { name: "ebCard", maxCount: 1 },
  { name: "rentalAgree", maxCount: 1 },
]

router.route("/shop-create").post(
  upload.fields(fields),
  ShopController.createShop
);
router.route("/shops").get(ShopController.getAllShops);
router
  .route("/shop/:shopId")
  .get(ShopController.getShopById)
  .put(upload.fields(fields),ShopController.updateShopById)
  .delete(ShopController.deleteShopById);

router.get('/shops-dropdown',ShopController.getShopDropDown)

export default router;
