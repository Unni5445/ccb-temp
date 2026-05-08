import { NextFunction, Request, Response } from "express";
import asyncHandler from "../utils/asyncHandler";
import Route from "../models/routes.model";
import Auditor from "../models/auditor.model";
import shuffleArray from "../utils/shuffle";
import Audit from "../models/audit.model";
import Shop from "../models/shop.model";
import ApiResponse from "../utils/ApiResponse";
import ErrorResponse from "../utils/errorResponse";
import { IBackeyProductAdd, ILiveSnacksCreate, IPaintingCreate, ITeaAuditCreate, InsideShopCreate,KitchenInsideAuditCreate,KitchenOutsideAuditCreate, UniformAuditCreate, employeeAuditCreate, wallBrandingAuditCreate } from "../types/request.types";
import { uploadFileToAzure } from "../utils/uploadFile";
import dayjs from "dayjs";
import Bin from "../models/bin.model";

class AuditController {
  static assignAudits = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const auditors = await Auditor.find({role:"auditor"});
      if (!auditors || auditors.length === 0) {
        return res
          .status(404)
          .json(new ErrorResponse("No auditors found", 404));
      }

      for (const auditor of auditors) {
        const route = await Route.findById(auditor.route);
        if (!route) {
          console.log(`Route not found for auditor: ${auditor.name}`);
          continue; // Skip this auditor if no associated route
        }

        let shuffleData = auditor.old_set.length !== 0 ? auditor.old_set : [0, 1, 2, 3, 4, 5, 6];
        const sets = shuffleArray((shuffleData as number[]));
        auditor.old_set = sets;
        await auditor.save();

        //Get the current date and calculate the start of the week (Monday)
        const currentDate = new Date();
        const startOfWeek = new Date(
          currentDate.setDate(currentDate.getDate() - currentDate.getDay() + 1)
        ); // Start of Monday

        //Loop through the shuffled sets and assign audits
        for (const set of sets) {
          // Calculate the audit date for this day (Monday to Saturday)
          const auditDate = new Date(startOfWeek);
          auditDate.setDate(auditDate.getDate() + set); // Set the correct date (Monday to Saturday)

          // Loop through each shop in the selected set for this day
          const shops = route.sets[set];
          if (!shops || shops.length === 0) {
            console.log(`No shops in set ${set} for auditor ${auditor.name}`);
            continue; // Skip this set if no shops are assigned
          }
          for(const shop of shops){
            await Audit.create({shop,auditor:auditor._id,auditDate})
          }
        }
      }
      
      res
        .status(200)
        .json(new ApiResponse(200, {}, "Audits assigned successfully."));
    }
  );

  static getAuditData = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {date} = req.body
      const auditDate = new Date(date);
      const startOfDay = new Date(auditDate.setUTCHours(0, 0, 0, 0));
      const endOfDay = new Date(auditDate.setUTCHours(23, 59, 59, 999));
      const audits = await Audit.find({auditDate: { $gte: startOfDay, $lt: endOfDay }})
        .populate('shop','shopName ownerName phone email address location district')
        .populate('auditor','name phone email')
      res.status(200).json(new ApiResponse(200,audits))
    }
  )

  static getAuditAllData = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const audits = await Audit.find()
        .populate('shop','shopName ownerName phone email address location district')
        .populate('auditor','name phone email')
      res.status(200).json(new ApiResponse(200,audits))
    }
  )

  static filterAudits = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {
        startDate,
        endDate,
        auditor,
        shop,
        status,
        minRating,
        maxRating,
        district,
        page = 1,
        limit = 10
      } = req.body;

      // Build filter query
      const filter: any = {};

      // Filter by date range
      if (startDate || endDate) {
        filter.auditDate = {};
        if (startDate) {
          filter.auditDate.$gte = new Date(startDate);
        }
        if (endDate) {
          // Set to end of day so audits on the end date are included
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999);
          filter.auditDate.$lte = end;
        }
      }

      // Filter by auditor
      if (auditor) {
        filter.auditor = auditor;
      }

      // Filter by shop or district
      if (shop) {
        filter.shop = shop;
      } else if (district) {
        const shopIds = await Shop.distinct('_id', { district });
        filter.shop = shopIds.length > 0 ? { $in: shopIds } : null;
      }

      // Filter by status
      if (status) {
        filter.status = status;
      }

      // Filter by rating range
      if (minRating !== undefined || maxRating !== undefined) {
        filter.rating = {};
        if (minRating !== undefined) {
          filter.rating.$gte = parseFloat(minRating);
        }
        if (maxRating !== undefined) {
          filter.rating.$lte = parseFloat(maxRating);
        }
      }

      // Calculate pagination
      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const skip = (pageNum - 1) * limitNum;

      // Get total count for pagination (uses the same filter including district)
      const totalCount = await Audit.countDocuments(filter);

      // Execute query with pagination and sorting
      const audits = await Audit.find(filter)
        .populate('shop', 'shopName ownerName phone email address location district')
        .populate('auditor', 'name phone email')
        .sort({ auditDate: -1 })
        .skip(skip)
        .limit(limitNum);

      // Calculate pagination metadata
      const totalPages = Math.ceil(totalCount / limitNum);

      res.status(200).json(new ApiResponse(200, {
        audits,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalItems: totalCount,
          itemsPerPage: limitNum,
          hasNextPage: pageNum < totalPages,
          hasPreviousPage: pageNum > 1
        }
      }));
    }
  )

  static getAuditById  = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const  {id} = req.params
      const audits = await Audit.findById(id)
        .populate('shop','shopName ownerName phone email address location')
        .populate('auditor','name phone email')
        .populate('liveSnacks.snacks.snack')
        .populate({
          path: 'bakeryProducts.product',
          populate: {
            path: 'brand', 
            select: 'name',
          },
        })
      res.status(200).json(new ApiResponse(200,audits))
    }
  )
  
  static getAuditByAuditor = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const  {id} = req.params
      const {date} = req.body
      const auditDate = new Date(date);
      const startOfDay = new Date(auditDate.setUTCHours(0, 0, 0, 0));
      const endOfDay = new Date(auditDate.setUTCHours(23, 59, 59, 999));
      const audits = await Audit.find({auditor:id,auditDate: { $gte: startOfDay, $lt: endOfDay }}).populate('shop','shopName ownerName phone email address location').populate('auditor','name phone email')
      res.status(200).json(new ApiResponse(200,audits))
    }
  )

  static getLastFiveAuditDateByShop = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const audit = await Audit.findById(id)
      if(!audit){
        return next(new ErrorResponse("Audit not found",404))
      }
      const audits = await Audit.find({shop:audit.shop}).select('auditDate').limit(5)
      res.status(200).json(new ApiResponse(200,audits))
    }
  )


  static teaAudit = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const data = req.body as ITeaAuditCreate
      const auditData:any = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      let imageUrls;
      if(req.files){
        const images = await Promise.all((req.files as Express.Multer.File[]).map(async(file,index)=>{
          const url = await uploadFileToAzure(file.buffer,file.originalname)
          return {
            imageUrl : url,
            location : data.location,
            date : data.date
          }
        }))
        imageUrls = images
      }
      const {location,date, ...audit} = data
      auditData.teaAudit = { ...audit, captureImages:imageUrls}
      await auditData.save()
      res.status(200).json(new ApiResponse(200,{},"Tea auditing successfully completed"))
    }
  )

  static getTeaAudit = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const auditData = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      res.status(200).json(new ApiResponse(200,auditData.teaAudit||null))
    }
  )

  static createCoffeeAudit = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const data = req.body as ITeaAuditCreate
      const auditData:any = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      let imageUrls;
      if(req.files){
        const images = await Promise.all((req.files as Express.Multer.File[]).map(async(file,index)=>{
          const url = await uploadFileToAzure(file.buffer,file.originalname)
          return {
            imageUrl : url,
            location : data.location,
            date : data.date
          }
        }))
        imageUrls = images
      }
      const {location,date, ...audit} = data
      auditData.coffeeAudit = { ...audit, captureImages:imageUrls}
      await auditData.save()
      res.status(200).json(new ApiResponse(200,{},"Coffee audit successfully"))
    }
  )

  static getCoffieAuditData = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const auditData = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      res.status(200).json(new ApiResponse(200,auditData.coffeeAudit||null))
    }
  )

  static createAuditLiveSnacks = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const data = req.body 
      const auditData:any = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      if(req.files){
        const images = await Promise.all((req.files as Express.Multer.File[]).map(async(file,index)=>{
          const url = await uploadFileToAzure(file.buffer,file.originalname)
          return {
            imageUrl : url,
            location : data.location,
            date : data.date
          }
        }))
        data.captureImages = images
      }
      const {location,date, ...audit} = data
      auditData.liveSnacks = audit
      await auditData.save()
      res.status(200).json(new ApiResponse(200,{},"Live snacks audit successfully"))
    }
  )

  static getLiveSnacksAudit = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const auditData = await Audit.findById(id).populate('liveSnacks.snacks.snack')
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      res.status(200).json(new ApiResponse(200,auditData.liveSnacks||null))
    }
  )

  static createBackeryAudit = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const data = req.body as IBackeyProductAdd
      const auditData = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      if(req.files){
        const images = await Promise.all((req.files as Express.Multer.File[]).map(async(file,index)=>{
          const url = await uploadFileToAzure(file.buffer,file.originalname)
          return {
            imageUrl : url,
            location : data.location,
            date : data.date
          }
        }))
        data.captureImages = images
      }
      const {location,date, ...audit} =  data
      auditData.bakeryProducts.push(audit)
      await auditData.save()
      res.status(200).json(new ApiResponse(200,{},"Bakery product audit add sucessfully"))
    }
  )

  static getBackeryAudit = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const auditData = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      res.status(200).json(new ApiResponse(200,auditData.bakeryProducts||null))
    }
  )

  static createInsideShopAudit = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;
      const { location, date, ...audit } = req.body;
      const auditData: any = await Audit.findById(id);
  
      if (!auditData) {
        return next(new ErrorResponse("Audit not found", 404));
      }
  
      const insideShopArea = [
        'teaCounter',
        'dining',
        'handWash',
        'juiceBar',
        'snackCounter',
        'dustbin',
        'liveSnackDisplay',
        'hotCounter',
        'normalCounter',
        'frontView',
        'iceCreamCounter',
      ];
  
      if (req.files) {
        const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  
        const uploadTasks: Promise<void>[] = insideShopArea.map(async (field) => {
          // Only update fields that are present in the request body
          if (!audit[field] && !files[`${field}Images`]) return;

          if (files[`${field}Images`]) {
            const imageUrls = await Promise.all(
              files[`${field}Images`].map(async (file) =>
                uploadFileToAzure(file.buffer, file.originalname).then((url) => ({
                  imageUrl: url,
                  location,
                  date,
                }))
              )
            );

            auditData.insideShop[field] = {
              ...audit[field],
              captureImages: imageUrls,
            };
          } else if (audit[field]) {
            auditData.insideShop[field] = {
              ...audit[field],
              captureImages: auditData.insideShop[field]?.captureImages || [],
            };
          }
        });
  
        await Promise.all(uploadTasks);
      }
  
      await auditData.save();
  
      res
        .status(200)
        .json(new ApiResponse(200, {}, "Inside shop audit created successfully"));
    }
  );
  
  
  static getInsideShopAudit = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const auditData:any = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      res.status(200).json(new ApiResponse(200,auditData.insideShop||null))
    }
  )

  static createInsideKitchenAudit = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;
      const { location, date, ...audit } = req.body;
      const auditData: any = await Audit.findById(id);
  
      if (!auditData) {
        return next(new ErrorResponse("Audit not found", 404));
      }
  
      const insideKitchenArea = [
        "snackMaking",
        "milkFreezer",
        "grinder",
        "sink",
        "workTable",
        "kitchenFloor",
        "exhaustFan",
        "kitchenLight",
      ];
  
      if (req.files) {
        const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  
        const uploadTasks: Promise<void>[] = [];
  
        insideKitchenArea.forEach((field) => {
          // Only update fields that are present in the request body
          if (!audit[field] && !files[`${field}Images`]) return;

          if (files[`${field}Images`]) {
            const images = files[`${field}Images`].map(async (file) => ({
              imageUrl: await uploadFileToAzure(file.buffer, file.originalname),
              location,
              date,
            }));

            uploadTasks.push(
              Promise.all(images).then((imageUrls) => {
                auditData.insideKitchen[field] = {
                  ...audit[field],
                  captureImages: imageUrls,
                };
              })
            );
          } else if (audit[field]) {
            auditData.insideKitchen[field] = {
              ...audit[field],
              captureImages: auditData.insideKitchen[field]?.captureImages || [],
            };
          }
        });
  
        await Promise.all(uploadTasks);
      }
  
      await auditData.save();
  
      res
        .status(200)
        .json(new ApiResponse(200, {}, "Inside kitchen audit successfully"));
    }
  );
  
  static getInsideKitchenAudit = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const auditData:any = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      res.status(200).json(new ApiResponse(200,auditData.insideKitchen||null))
    }
  )
  static createOutsideKitchenAudit = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;
      const data = req.body
      const auditData:any = await Audit.findById(id);
  
      if (!auditData) {
        return next(new ErrorResponse("Audit not found", 404));
      }
  
      const { location, date, ...audit } = data;
  
      const outsideShopArea = [
        "shopBoard",
        "lollipopStandArea",
      ];
  
      if (req.files) {
        const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  
        await Promise.all(
          outsideShopArea.map(async (field) => {
            if (files[`${field}Images`]) {
              const imageUrls = await Promise.all(
                files[`${field}Images`].map(async (file) => ({
                  imageUrl: await uploadFileToAzure(file.buffer, file.originalname),
                  location,
                  date,
                }))
              );
              auditData.outsideKitchen[field] = {...audit[field], captureImages: imageUrls,};
            }else{
              auditData.outsideKitchen[field] = {
                ...audit[field],
                captureImages: [],
              };
            }
          })
        );
      }
      await auditData.save();
      res.status(200).json(new ApiResponse(200, {}, "Outside kitchen audit successfully"));
    }
  );
  static getOutsideKitchenAudit = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const auditData:any = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      res.status(200).json(new ApiResponse(200,auditData.outsideKitchen||null))
    }
  )

  static createWallBrandingAudit = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;
      const data = req.body
      const auditData:any = await Audit.findById(id);
  
      if (!auditData) {
        return next(new ErrorResponse("Audit not found", 404));
      }
  
      const { location, date, ...audit } = data;
  
      const wallBrandingArea = [
        "menuBrand",
        "map",
        "bunzoSection",
        "bakshanamSection",
        "pillarBranding"
      ];
  
      if (req.files) {
        const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  
        await Promise.all(
          wallBrandingArea.map(async (field) => {
            if (files[`${field}Images`]) {
              const imageUrls = await Promise.all(
                files[`${field}Images`].map(async (file) => ({
                  imageUrl: await uploadFileToAzure(file.buffer, file.originalname),
                  location,
                  date,
                }))
              );
              auditData.wallBranding[field] = {...audit[field], captureImages: imageUrls,};
            }else{
              auditData.wallBranding[field] = {
                ...audit[field],
                captureImages: [],
              };
            }
          })
        );
      }
      await auditData.save();
      res.status(200).json(new ApiResponse(200, {}, "Wall branding audit successfully"));
    }
  );

  static getWallBrandingAudit = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const auditData = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      res.status(200).json(new ApiResponse(200,auditData.wallBranding||null))
    }
  )

  static createEmployeeAudit = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const data = req.body as employeeAuditCreate
      const auditData = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      auditData.employees.push(data)
      await auditData.save()
      res.status(200).json(new ApiResponse(200,{},'Employee audit successfully'))
    }
  )

  static getEmployeeAuditData = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const auditData = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      const response = auditData.employees.length > 0 && auditData.employees
      res.status(200).json(new ApiResponse(200,response))
    }
  )

  static createPainting = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const data = req.body as IPaintingCreate
      const auditData:any = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      let imageUrls;
      if(req.files){
        const images = await Promise.all((req.files as Express.Multer.File[]).map(async(file,index)=>{
          const url = await uploadFileToAzure(file.buffer,file.originalname)
          return {
            imageUrl : url,
            location : data.location,
            date : data.date
          }
        }))
        imageUrls = images
      }
      const {location,date, ...audit} = data
      auditData.painting = {...audit,captureImages:imageUrls}
      await auditData.save()
      res.status(200).json(new ApiResponse(200,{},"Painting audit successfully"))
    }
  )

  static getPaintingAudit = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const auditData = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      res.status(200).json(new ApiResponse(200,auditData.painting || null))
    }
  )

  static createStackAudit = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const data = req.body as {remark:string;location:string;date:string}
      const auditData:any = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      let imageUrls;
      if(req.files){
        const images = await Promise.all((req.files as Express.Multer.File[]).map(async(file,index)=>{
          const url = await uploadFileToAzure(file.buffer,file.originalname)
          return {
            imageUrl : url,
            location : data.location,
            date : data.date
          }
        }))
        imageUrls = images
      }
      const {location,date, ...audit} = data
      auditData.stock = {...audit,captureImages:imageUrls}
      await auditData.save()
      res.status(200).json(new ApiResponse(200,{},"Stock audit successfully"))
    }
  )

  static getStackAudit = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const auditData = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      res.status(200).json(new ApiResponse(200,auditData.stock || null))
    }
  )

  static createUniformAudit = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;
      const data = req.body as UniformAuditCreate;

      const auditData = await Audit.findById(id);
      if (!auditData) {
        return next(new ErrorResponse("Audit not found", 404));
      }
      auditData.uniformSection = data
      await auditData.save();
      res.status(200).json(new ApiResponse(200, auditData, "Uniform audit successfully created"));
    }
  );

  static getUniformAudit = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const auditData = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      res.status(200).json(new ApiResponse(200,auditData.uniformSection || null))
    }
  )

  static createAudio = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const data = req.body as {recordUrl:string,date:Date}
      const auditData = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      if(req.file){
        const fileUrl = await uploadFileToAzure(req.file.buffer,req.file.originalname)
        data.recordUrl = fileUrl
      }
      auditData.audioRecord = data
      await auditData.save()
      res.status(200).json(new ApiResponse(200,{},"Audio record submited successfully"))
    }
  )

  static getAudioRecord = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const auditData = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      res.status(200).json(new ApiResponse(200,auditData.audioRecord || null))
    }
  )

  static createSignature = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const data = req.body as {signaturedBy:'owner'|'employee',signaturedName:string,signature:string,comment:string}
      const auditData = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      if(req.file){
        const fileUrl = await uploadFileToAzure(req.file.buffer,req.file.originalname)
        data.signature = fileUrl
      }
      auditData.signaturedBy = data.signaturedBy
      auditData.signature = data.signature
      auditData.signaturedName = data.signaturedName
      auditData.comment = data.comment
      auditData.outTime = new Date()
      const ratings = [
        auditData.teaAudit?.rating || 0,
        auditData.coffeeAudit?.rating || 0,
        auditData.liveSnacks?.rating || 0,
        auditData.insideShop?.teaCounter?.rating || 0,
        auditData.insideShop?.dining?.rating || 0,
        auditData.insideShop?.handWash?.rating || 0,
        auditData.insideShop?.juiceBar?.rating || 0,
        auditData.insideShop?.snackCounter?.rating || 0,
        auditData.insideShop?.dustbin?.rating || 0,
        auditData.insideShop?.liveSnackDisplay?.rating || 0,
        auditData.insideShop?.hotCounter?.rating || 0,
        auditData.insideShop?.normalCounter?.rating || 0,
        auditData.insideShop?.frontView?.rating || 0,
        auditData.insideShop?.iceCreamCounter?.rating || 0,
        auditData.insideKitchen?.snackMaking?.rating || 0,
        auditData.insideKitchen?.milkFreezer?.rating || 0,
        auditData.insideKitchen?.grinder?.rating || 0,
        auditData.insideKitchen?.sink?.rating || 0,
        auditData.insideKitchen?.workTable?.rating || 0,
        auditData.insideKitchen?.kitchenFloor?.rating || 0,
        auditData.insideKitchen?.exhaustFan?.rating || 0,
        auditData.insideKitchen?.kitchenLight?.rating || 0,
        auditData.outsideKitchen?.shopBoard?.rating || 0,
        auditData.outsideKitchen?.lollipopStandArea?.rating || 0,
        auditData.wallBranding?.menuBrand?.rating || 0,
        auditData.wallBranding?.map?.rating || 0,
        auditData.wallBranding?.bunzoSection?.rating || 0,
        auditData.wallBranding?.bakshanamSection?.rating || 0,
        auditData.wallBranding?.pillarBranding?.rating || 0,
        auditData.painting?.rating || 0,
        auditData.uniformSection?.rating || 0,
      ];

      // Calculate the average rating
      const totalRating = ratings.reduce((acc, rating) => acc + rating, 0);
      const overallRating = ratings.length ? totalRating / ratings.length : 0;

      // Update the overall rating in the document
      auditData.rating = parseFloat(overallRating.toFixed(2));
      auditData.status = "completed"
      await auditData.save()
      res.status(200).json(new ApiResponse(200,{},"Signature submited successfully"))
    }
  )

  static getSignature = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const {id} = req.params
      const auditData = await Audit.findById(id)
      if(!auditData){
        return next(new ErrorResponse("Audit not found",404))
      }
      const response = {
        signaturedBy:auditData.signaturedBy || "",
        signature:auditData.signature||""
      }
      res.status(200).json(new ApiResponse(200,response))
    }
  )

  static assignAuditByAuditor = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const auditor = req.auditor
      const { routeId } = req.params
      const currentDate = dayjs()

      if (!auditor || !Array.isArray(auditor.routes) || auditor.routes.length === 0) {
        return next(new ErrorResponse("Auditor routes not provided or empty", 400))
      }

      // Get weekday index (Sunday → last)
      const currentDateIndex = currentDate.day()
      const adjustedIndex = currentDateIndex === 0 ? 6 : currentDateIndex - 1

      // Fetch route
      const route: any = await Route.findById(routeId)

      if (!route) {
        return next(new ErrorResponse("Route not found", 404))
      }

      if (!route.sets?.[adjustedIndex] || route.sets[adjustedIndex].length === 0) {
        return next(new ErrorResponse("Today no shops provided", 400))
      }

      const shops = route.sets[adjustedIndex]

      const audits = shops.map((shop: any) => ({
        shop,
        auditor: auditor._id,
        auditDate: currentDate,
      }))

      await Audit.insertMany(audits)

      res.status(200).json(
        new ApiResponse(200, {}, "Audit assigned successfully")
      )
    }
  )

  static assignRAuditByAuditor = asyncHandler(
    async(req:Request,res:Response,next:NextFunction)=>{
      const auditor = req.auditor
      const {routeId} = req.params
      // const currentDate = dayjs()
      // const currentDateIndex = currentDate.day()
      if (!auditor || !Array.isArray(auditor.routes) || auditor.routes.length === 0) {
        return next(new ErrorResponse("Auditor routes not provided or empty",400))
      }

      // const routeIds = auditor.routes;
      const route = await Route.findById(routeId);
        if (!route) {
          return next(new ErrorResponse("Route not found",404))
        }

        let shuffleData = auditor.old_set.length !== 0 ? auditor.old_set : [0, 1, 2, 3, 4, 5, 6];
        const sets = shuffleArray((shuffleData as number[]));
        auditor.old_set = sets;
        await auditor.save();
        const currentDate = new Date();
        const startOfWeek = new Date(
          currentDate.setDate(currentDate.getDate() - currentDate.getDay() + 1)
        ); 

        
        for (const set of sets) {
          
          const auditDate = new Date(startOfWeek);
          auditDate.setDate(auditDate.getDate() + set); 

          // Loop through each shop in the selected set for this day
          const shops = route.sets[set];
          
          if (!shops || shops.length === 0) {
            // console.log(`No shops in set ${set} for auditor ${auditor.name}`);
            continue; 
          }
          const existingAudits = await Audit.find({
            auditor: auditor._id,
            auditDate,
            shop: { $in: shops }
          }).select("shop");

          const auditedShopIds = new Set(existingAudits.map(a => a.shop.toString()));

          for(const shop of shops){
            if (auditedShopIds.has(shop.toString())) {
              continue;
            }
            await Audit.create({shop,auditor:auditor._id,auditDate})
          }
        }
      res.status(200).json(new ApiResponse(200,{},"Audit assigned successfully"))
    }
  )

  static deleteAudit = asyncHandler(async(req:Request,res:Response,next:NextFunction)=>{
    const {auditId} = req.params
    const audit = await Audit.findById(auditId)
    if(!audit){
      return next(new ErrorResponse('Shop not found',404))
    }
    await Bin.create({modelName:"Audit",data:audit})
    await Audit.findByIdAndDelete(auditId)
    res.status(200).json(new ApiResponse(200,{},"Audit deleted successfully"))
  })

  static checkIn = asyncHandler(async(req:Request,res:Response,next:NextFunction)=>{
    const {auditId} = req.params
    const {latitude, longitude, address} = req.body
    const clientIP = req.ip || req.headers['x-forwarded-for'] as string || req.connection.remoteAddress

    const audit = await Audit.findById(auditId)
    if(!audit){
      return next(new ErrorResponse('Audit not found',404))
    }

    audit.checkInTime = new Date()
    audit.checkInLocation = {
      lat: latitude,
      lng: longitude,
      address: address || ''
    }
    audit.auditIPs.push({
      section: 'checkIn',
      ip: clientIP,
      timestamp: new Date()
    })
    audit.status = 'in progress'
    audit.inTime = new Date()

    await audit.save()
    res.status(200).json(new ApiResponse(200,{},'Check-in successful'))
  })

  static checkOut = asyncHandler(async(req:Request,res:Response,next:NextFunction)=>{
    const {auditId} = req.params
    const {latitude, longitude, address} = req.body
    const clientIP = req.ip || req.headers['x-forwarded-for'] as string || req.connection.remoteAddress

    const audit = await Audit.findById(auditId)
    if(!audit){
      return next(new ErrorResponse('Audit not found',404))
    }

    audit.checkOutTime = new Date()
    audit.checkOutLocation = {
      lat: latitude,
      lng: longitude,
      address: address || ''
    }
    audit.auditIPs.push({
      section: 'checkOut',
      ip: clientIP,
      timestamp: new Date()
    })

    await audit.save()
    res.status(200).json(new ApiResponse(200,{},'Check-out successful'))
  })
}

export default AuditController;
