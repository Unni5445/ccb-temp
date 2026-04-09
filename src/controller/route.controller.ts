import { NextFunction, Request, Response } from "express";
import asyncHandler from "../utils/asyncHandler";
import Route from "../models/routes.model";
import ApiResponse from "../utils/ApiResponse";
import ErrorResponse from "../utils/errorResponse";
import Bin from "../models/bin.model";
import { IRouteCreate, IRouteUpdate } from "../types/request.types";
import Shop from "../models/shop.model";
import { Types } from "mongoose";
import Auditor from "../models/auditor.model";

class RouteController {
  static createRoute = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const data = req.body as IRouteCreate
        const newRoute = await Route.create(data)
        res.status(201).json(new ApiResponse(200,{},'Route created successfully'))
    }
  );

  static getAllRoutes = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const routes = await Route.find().populate('shops','shopName address')
        res.status(200).json(new ApiResponse(200,routes))
    }
  );

  static getRouteById = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;
      const route = await Route.findById(id).populate('shops', 'shopName address');
      
      if (!route) {
        return next(new ErrorResponse('Route not Found', 404));
      }
  
      const routeObject = route.toObject();
  
      const populatedSets = await Promise.all(
        routeObject.sets.map(async(set) => {
          return Promise.all(
            set.map(async (shopId: Types.ObjectId) => {
              const shop = await Shop.findById(shopId, 'shopName address');
              return shop;
            })
          );
        })
      );
  
      routeObject.sets = populatedSets;
  
      res.status(200).json(new ApiResponse(200, routeObject));
    }
  );
  ;

  static getAllRoutesDropdown = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const routes = await Route.find().select('name')
        res.status(200).json(new ApiResponse(200,routes))
    }
  );

  static updateRoute = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const  {id} = req.params 
        const data = req.body as IRouteUpdate
        const updatedRoute = await Route.findByIdAndUpdate(id,data)
        if(!updatedRoute){
            return next(new ErrorResponse('Route not found',404))
        }
        res.status(200).json(new ApiResponse(200,{},"Route updated successfully"))
    }
  );

  static deleteRoute = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const  {id} = req.params 
        const exitingRoute = await Route.findById(id)
        if(!exitingRoute){
            return next(new ErrorResponse('Route not found',404))
        }
        await Bin.create({modelName:"Route",data:exitingRoute})
        await Route.findByIdAndDelete(id)
        res.status(200).json(new ApiResponse(200,{},"Route deleted successfully"))
    }
  );

  static addShopByRouteId = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
        const {id} = req.params
        const {shops} = req.body
        const route = await Route.findById(id)
        if(!route){
            return next(new ErrorResponse('Route not found',404))
        }
        route.shops = shops
        await route.save()
        res.status(200).json(new ApiResponse(200,{},"Shop added successfully"))
    }
  );

  static removeShopByRouteId = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
        const {id} = req.params
        const {shopId} = req.body
        const route:any = await Route.findById(id)
        if(!route){
            return next(new ErrorResponse('Route not found',404))
        }
        const filterRemoveShop =  route.shops.filter((shop:any)=>shop.toString() !== shopId.toString())
        route.sets = route.sets.map((set: any[]) =>
          set.filter((shop: any) => shop.toString() !== shopId.toString())
        );
        route.shops = filterRemoveShop
        await route.save()
        res.status(200).json(new ApiResponse(200,{},"Shop removed successfully"))
    }
  );

  static addSetsRoutes = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
        const {id} = req.params
        const {setIndex,shops} = req.body
        const route = await Route.findById(id)
        if(!route){
            return next(new ErrorResponse('Route not found',404))
        }
        route.sets[setIndex] = shops
        await route.save()
        res.status(200).json(new ApiResponse(200,{},"Route set added successfully"))
    }
  );

  static deleteRouteSetShop = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;
      const { setIndex, shopId } = req.body;
  
      const route = await Route.findById(id);
      if (!route) {
        return next(new ErrorResponse('Route not found', 404));
      }
  
      if (setIndex < 0 || setIndex > 6) {
        return next(new ErrorResponse('Invalid set index. Set index must be between 0 and 6.', 400));
      }
  
      const deletedRouteSet = route.sets[setIndex].filter(
        (shop:any) => shop.toString() !== shopId.toString()
      );
  
      route.sets[setIndex] = deletedRouteSet;

      await route.save();
      res.status(200).json(new ApiResponse(200, {}, "Shop removed from set successfully"));
    }
  );

  static getUnassignedShops = asyncHandler(async (req, res, next) => {
    const assignedShops = await Route.find().distinct("shops");

    const unassignedShops = await Shop.find({
      _id: { $nin: assignedShops },
    }).select("shopName location address ownerName");

    res.status(200).json(new ApiResponse(200, unassignedShops));
  });

  static getUnassignedRoutes = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const assignedRoutes = await Auditor.find({ route: { $exists: true } }).distinct("route");

    const unassignedRoutes = await Route.find({
        _id: { $nin: assignedRoutes },
    }).select("name");

    res.status(200).json(new ApiResponse(200, unassignedRoutes));
  });

  static getShopByRoutes = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const auditor = req.auditor;

        if (!auditor || !Array.isArray(auditor.routes) || auditor.routes.length === 0) {
          return next(new ErrorResponse("Auditor routes not provided or empty",400))
        }

        const routeIds = auditor.routes;
        
        const getAllShops = await Route.find({ _id: { $in: routeIds } }).select(
          "shops"
        ).populate("shops");

        if (getAllShops.length === 0) {
          return next(new ErrorResponse("No shops found for the given routes",404))
        }
        const shops = getAllShops.flatMap((route) => route.shops);
        res.status(200).json(new ApiResponse(200, shops));
  });

  static getRoutesByAuditor = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const {id} = req.params;
        const auditor = await Auditor.findById(id).populate('routes','name').select('routes')
        if (!auditor || !Array.isArray(auditor.routes) || auditor.routes.length === 0) {
          return next(new ErrorResponse("Auditor routes not provided or empty",400))
        }

        const routes = auditor.routes;
        res.status(200).json(new ApiResponse(200, routes));
  });
}

export default RouteController;
