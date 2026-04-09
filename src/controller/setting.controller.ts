import { NextFunction, Request, Response } from "express";
import asyncHandler from "../utils/asyncHandler";
import Brand from "../models/brand.model";
import ApiResponse from "../utils/ApiResponse";
import ErrorResponse from "../utils/errorResponse";
import Bin from "../models/bin.model";
import Product from "../models/product.model";
import Snack from "../models/snack.model";

class SettingController {
  static createBrand = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const data = req.body;
      await Brand.create(data);
      res
        .status(201)
        .json(new ApiResponse(200, {}, "Brand added successfully"));
    }
  );

  static getAllBrand = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const allBrands = await Brand.find();
      res.status(200).json(new ApiResponse(200, allBrands));
    }
  );

  static updateBrand = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const {id} = req.params
      const data = req.body as {name:string}
      const brand = await Brand.findById(id);
      if(!brand){
        return next(new ErrorResponse("Brand not found",404))
      }
      await Brand.findByIdAndUpdate(id,data)
      res.status(200).json(new ApiResponse(200,{},'Brand update successfully'));
    }
  );

  static deleteBrand = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;
      const exitingBrand = await Brand.findById(id);
      if (!exitingBrand) {
        return next(new ErrorResponse("Brand not found", 404));
      }
      await Bin.create({ modelName: "Brand", data: exitingBrand });
      await Brand.findByIdAndDelete(id);
      res
        .status(200)
        .json(new ApiResponse(200, {}, "Brand deleted successfully"));
    }
  );

  static createProduct = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const data = req.body;
      await Product.create(data);
      res
        .status(201)
        .json(new ApiResponse(200, {}, "Product added successfully"));
    }
  );

  static getAllProducts = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const allProducts = await Product.find().populate('brand');
      res.status(200).json(new ApiResponse(200, allProducts));
    }
  );

  static updateProduct = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const {id} = req.params
      const data = req.body
      const product = await Product.findById(id);
      if(!product){
        return next(new ErrorResponse("Brand not found",404))
      }
      await Product.findByIdAndUpdate(id,data)
      res.status(200).json(new ApiResponse(200,{},'Brand update successfully'));
    }
  );

  static deleteProduct = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;
      const exitingProduct = await Brand.findById(id);
      if (!exitingProduct) {
        return next(new ErrorResponse("Product not found", 404));
      }
      await Bin.create({ modelName: "Product", data: exitingProduct });
      await Product.findByIdAndDelete(id);
      res
        .status(200)
        .json(new ApiResponse(200, {}, "Product deleted successfully"));
    }
  );

  static createSnack = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const data = req.body;
      await Snack.create(data);
      res
        .status(201)
        .json(new ApiResponse(200, {}, "Snack added successfully"));
    }
  );

  static getAllSnacks = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const allSnacks = await Snack.find();
      res.status(200).json(new ApiResponse(200, allSnacks));
    }
  );

  static updateSnack = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const {id} = req.params
      const data = req.body as {name:string}
      const snack = await Snack.findById(id);
      if(!snack){
        return next(new ErrorResponse("Snack not found",404))
      }
      await Snack.findByIdAndUpdate(id,data)
      res.status(200).json(new ApiResponse(200,{},'Snack update successfully'));
    }
  );

  static deleteSnack = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;
      const exitingSnack = await Snack.findById(id);
      if (!exitingSnack) {
        return next(new ErrorResponse("Snack not found", 404));
      }
      await Bin.create({ modelName: "Snack", data: exitingSnack });
      await Snack.findByIdAndDelete(id);
      res
        .status(200)
        .json(new ApiResponse(200, {}, "Snack deleted successfully"));
    }
  );
}

export default SettingController;
