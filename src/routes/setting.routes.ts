import express from "express";
import SettingController from "../controller/setting.controller";

const router = express.Router()

router.route('/setting/brand/add').post(SettingController.createBrand)
router.route('/setting/brand/:id')
    .put(SettingController.updateBrand)
    .delete(SettingController.deleteBrand)
router.route('/brands').get(SettingController.getAllBrand)

router.route('/setting/snack/add').post(SettingController.createSnack)
router.route('/setting/snack/:id')
    .put(SettingController.updateSnack)
    .delete(SettingController.deleteSnack)
router.route('/snacks').get(SettingController.getAllSnacks)


router.route('/setting/product/add').post(SettingController.createProduct)
router.route('/setting/product/:id')
    .put(SettingController.updateProduct)
    .delete(SettingController.deleteProduct)
router.route('/products').get(SettingController.getAllProducts)


export default router;