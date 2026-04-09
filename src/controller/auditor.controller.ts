import { NextFunction, Request, Response } from "express"
import asyncHandler from "../utils/asyncHandler"
import Auditor from "../models/auditor.model"
import ApiResponse from "../utils/ApiResponse"
import Bin from "../models/bin.model"
import { uploadFileToAzure } from "../utils/uploadFile"
import sendEmail from "../utils/sendEmail"
import { generateFirstLoginEmail } from "../utils/template"
import { IAuditorCreate, IAuditorUpdate } from "../types/request.types"
import ErrorResponse from "../utils/errorResponse"

interface FileFields {
    documentFile?: Express.Multer.File[];
    drivingLicenseFile?: Express.Multer.File[];
}

class AuditorController{
    static createAuditor = asyncHandler(async(req:Request,res:Response,next:NextFunction)=>{
        const data = req.body as IAuditorCreate
        const auditor = await Auditor.findOne({email:data.email}).select('-password')
        if(auditor){
            return next(new ErrorResponse('This email is already registered. Try another one',400))
        }
        data.password = "Welcome123@"
        if(req.files){
            const documentFile = (req.files as FileFields).documentFile?.[0]
            const drivingLicenseFile = (req.files as FileFields).drivingLicenseFile?.[0]
            if(documentFile){
                data.documentUrl = await uploadFileToAzure(documentFile.buffer,documentFile.originalname)
            }
            if(drivingLicenseFile){
                data.drivingLicense = await uploadFileToAzure(drivingLicenseFile.buffer,drivingLicenseFile.originalname)
            }
        }
        const newAuditor = await Auditor.create(data)
        const emailText = generateFirstLoginEmail(data.name,data.email,data.password,'Chithra Coffee Bar')
        await sendEmail(data.email,'First time login credentials',emailText)
        res.status(201).json(new ApiResponse(200,{},"Auditor created successfully"))
    })
    static getAllAuditors = asyncHandler(async(req:Request,res:Response,next:NextFunction)=>{
        const allauditors = await Auditor.find().select('-password')
        res.status(200).json(new ApiResponse(200,allauditors))
    })
    static getAuditorById = asyncHandler(async(req:Request,res:Response,next:NextFunction)=>{
        const {auditorId} = req.params
        const auditor = await Auditor.findById(auditorId).select('-password')
        if(!auditor){
            return next(new ErrorResponse('Auditor not found',404))
        }
        res.status(200).json(new ApiResponse(200,auditor))
    })
    static updateAuditorById = asyncHandler(async(req:Request,res:Response,next:NextFunction)=>{
        const {auditorId} = req.params
        const data = req.body as IAuditorUpdate
        if(req.files){
            const documentFile = (req.files as FileFields).documentFile?.[0]
            const drivingLicenseFile = (req.files as FileFields).drivingLicenseFile?.[0]
            if(documentFile){
                data.documentUrl = await uploadFileToAzure(documentFile.buffer,documentFile.originalname)
            }
            if(drivingLicenseFile){
                data.drivingLicense = await uploadFileToAzure(drivingLicenseFile.buffer,drivingLicenseFile.originalname)
            }
        }
        const auditor = await Auditor.findByIdAndUpdate(auditorId,data)
        res.status(200).json(new ApiResponse(200,{},"Auditor updated successfully"))
    })
    static deleteAuditorById = asyncHandler(async(req:Request,res:Response,next:NextFunction)=>{
        const {auditorId} = req.params
        const auditor = await Auditor.findById(auditorId)
        await Bin.create({modelName:"Auditor",data:auditor})
        await Auditor.findByIdAndDelete(auditorId)
        res.status(200).json(new ApiResponse(200,{},"Auditor deleted successfully"))
    })

    static profileUpdate = asyncHandler(async(req:Request,res:Response,next:NextFunction)=>{
        const {id} = req.params
        const data = req.body as {email:string,name:string,address:string,phone:string,profile:string}
        if(!req.file){
            return next(new ErrorResponse('Please upload valid file',400))
        }
        data.profile = await uploadFileToAzure(req.file.buffer,req.file.originalname)
        const updateProfile = await Auditor.findByIdAndUpdate(id,data)
        res.status(200).json(new ApiResponse(200,{},"Profile updated successfully"))
    })

}
export default AuditorController