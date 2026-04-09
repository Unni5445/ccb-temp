import express from "express";
import RouteController from "../controller/route.controller";
import { protect } from "../middleware/authProtect";

const router = express.Router();

router.route("/route-add").post(RouteController.createRoute);
router.route("/routes").get(RouteController.getAllRoutes)
router
  .route("/route/:id")
  .get(RouteController.getRouteById)
  .put(RouteController.updateRoute)
  .delete(RouteController.deleteRoute);

router.route('/route/:id/add-set').post(RouteController.addSetsRoutes)
router.route('/route/:id/remove-set').post(RouteController.deleteRouteSetShop)
router.route('/route/:id/add-shop').post(RouteController.addShopByRouteId)
router.route('/route/:id/remove-shop').post(RouteController.removeShopByRouteId)
router.get('/routes-dropdown',RouteController.getAllRoutesDropdown)
router.get("/shops/unassigned", RouteController.getUnassignedShops);
router.get("/routes/unassigned", RouteController.getUnassignedRoutes);
router.get("/routes/shops", protect, RouteController.getShopByRoutes);
router.get("/auditor/routes/:id", RouteController.getRoutesByAuditor);

export default router;
