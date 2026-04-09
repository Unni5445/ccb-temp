import { NextFunction, Request, Response } from "express"
import asyncHandler from "../utils/asyncHandler"
import Shop from "../models/shop.model"
import ApiResponse from "../utils/ApiResponse"
import Bin from "../models/bin.model"
import ErrorResponse from "../utils/errorResponse"
import { uploadFileToAzure } from "../utils/uploadFile"
import { IShopCreate,IShopUpdate } from "../types/request.types"

interface FileFields {
    rentalAgree?: Express.Multer.File[];
    shopPhoto?: Express.Multer.File[];
    commercialAgree?: Express.Multer.File[];
    gstCertificate?: Express.Multer.File[];
    ebCard?: Express.Multer.File[];
}

class ShopController{
    static createShop = asyncHandler(async(req:Request,res:Response,next:NextFunction)=>{
        const data = req.body as IShopCreate
        if(req.files){
            const shopPhoto = (req.files as FileFields).shopPhoto?.[0]; 
            const commercialAgree = (req.files as FileFields).commercialAgree?.[0]; 
            const gstCertificate = (req.files as FileFields).gstCertificate?.[0]; 
            const ebCard = (req.files as FileFields).ebCard?.[0]; 
            const rentalAgree = (req.files as FileFields).rentalAgree?.[0]; 
            
            if (shopPhoto) {
                data.shopPhoto = await uploadFileToAzure(shopPhoto.buffer,shopPhoto.originalname); 
            }
            if (commercialAgree) {
                data.commercialAgree = await uploadFileToAzure(commercialAgree.buffer,commercialAgree.originalname); 
            }
            if (gstCertificate) {
                data.gstCertificate = await uploadFileToAzure(gstCertificate.buffer,gstCertificate.originalname); 
            }
            if (ebCard) {
                data.ebCard = await uploadFileToAzure(ebCard.buffer,ebCard.originalname); 
            }
            if (rentalAgree) {
                data.rentalAgree = await uploadFileToAzure(rentalAgree.buffer,rentalAgree.originalname); 
            }
        }

        await Shop.create(data)
        res.status(201).json(new ApiResponse(200,{},"Shop created successfully"))
    })

    static getAllShops = asyncHandler(async(req:Request,res:Response,next:NextFunction)=>{
        const allShops = await Shop.find()
        res.status(200).json(new ApiResponse(200,allShops))
    })

    static getShopById = asyncHandler(async(req:Request,res:Response,next:NextFunction)=>{
        const {shopId} = req.params
        const shop = await Shop.findById(shopId)
        res.status(200).json(new ApiResponse(200,shop))
    })

    static updateShopById = asyncHandler(async(req:Request,res:Response,next:NextFunction)=>{
        const {shopId} = req.params
        const data = req.body as IShopUpdate
        if(req.files){
            const shopPhoto = (req.files as FileFields).shopPhoto?.[0]; 
            const commercialAgree = (req.files as FileFields).commercialAgree?.[0]; 
            const gstCertificate = (req.files as FileFields).gstCertificate?.[0]; 
            const ebCard = (req.files as FileFields).ebCard?.[0]; 
            const rentalAgree = (req.files as FileFields).rentalAgree?.[0]; 

            if (shopPhoto) {
                data.shopPhoto = await uploadFileToAzure(shopPhoto.buffer,shopPhoto.originalname); 
            }
            if (commercialAgree) {
                data.commercialAgree = await uploadFileToAzure(commercialAgree.buffer,commercialAgree.originalname); 
            }
            if (gstCertificate) {
                data.gstCertificate = await uploadFileToAzure(gstCertificate.buffer,gstCertificate.originalname); 
            }
            if (ebCard) {
                data.ebCard = await uploadFileToAzure(ebCard.buffer,ebCard.originalname); 
            }
            if (rentalAgree) {
                data.rentalAgree = await uploadFileToAzure(rentalAgree.buffer,rentalAgree.originalname); 
            }
        }
        const shop = await Shop.findByIdAndUpdate(shopId,data)
        if(!shop){
            return next(new ErrorResponse('Shop not found',404))
        }
        res.status(200).json(new ApiResponse(200,{},"Shop updated successfully"))
    })

    static deleteShopById = asyncHandler(async(req:Request,res:Response,next:NextFunction)=>{
        const {shopId} = req.params
        const shop = await Shop.findById(shopId)
        if(!shop){
            return next(new ErrorResponse('Shop not found',404))
        }
        await Bin.create({modelName:"Shop",data:shop})
        await Shop.findByIdAndDelete(shopId)
        res.status(200).json(new ApiResponse(200,{},"Shop deleted successfully"))
    })

    static getShopDropDown = asyncHandler(async(req:Request,res:Response,next:NextFunction)=>{
        const getAllShops = await Shop.find().select('shopName address')
        res.status(200).json(new ApiResponse(200,getAllShops))
    })

}

export default ShopController