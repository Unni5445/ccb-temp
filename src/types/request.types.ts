import { Types } from "mongoose";

export interface IShopCreate{
    shopName: string;
    shopPhoto?: string;
    ownerName: string;
    propertyType: string;
    phone: number;
    email: string;
    onBoardingDate: string;
    renewalDate: string;
    address: string;
    district: string;
    state: string;
    country: string;
    location: string;
    franchiseType:string;
    fssiCertificateNo: string;
    commercialAgree?: string;
    gstCertificate?: string;
    ebCard?:string;
    rentalAgree?:string;
    fssiRenewalDate: string;
}

export interface IShopUpdate{
    shopName: string;
    shopPhoto?: string;
    ownerName: string;
    propertyType: string;
    phone: number;
    email: string;
    onBoardingDate: string;
    renewalDate: string;
    address: string;
    district: string;
    state: string;
    country: string;
    location: string;
    franchiseType:string;
    fssiCertificateNo: string;
    commercialAgree?: string;
    gstCertificate?: string;
    ebCard?:string;
    rentalAgree?:string;
    fssiRenewalDate: string;
}

export interface IRouteCreate{
    name : string;
}

export interface IRouteUpdate{
    name : string;
}

export interface IAuditorCreate{
    name: string;
    email: string;
    phone: string;
    role?: 'auditor' | 'super-admin';
    password: string;
    address: string;
    documentType: 'aadhar' | 'pan';
    documentUrl?: string;
    route?: Types.ObjectId;
    routes: Types.ObjectId[];
    drivingLicenseNo:string;
    drivingLicense?:string,
    drivingLicenseExpiryDate:string;
}

export interface IAuditorUpdate{
    name: string;
    phone: string;
    role: 'auditor' | 'super-admin';
    password: string;
    address: string;
    documentType: 'aadhar' | 'pan';
    documentUrl?: string;
    route?: Types.ObjectId;
    routes: Types.ObjectId[];
    drivingLicenseNo:string;
    drivingLicense?:string,
    drivingLicenseExpiryDate:string;
}

export interface ICaptureImage {
    imageUrl: string;
    location: string;
    date: string;
}
  
export interface ITeaAuditCreate {
    quality: "good" | "bad";
    color: "light" | "perfect" | "dark";
    sugarLevel: "high" | "low" | "perfect";
    temperature: "hot" | "warm" | "cold";
    aroma: "excellent" | "bad";
    taste: "excellent" | "bad";
    remark: string;
    rating: number;
    location : string;
    date: string;
    // captureImages: ICaptureImage[]; 
}
  
export interface IBackeyProductAdd {
    product?: string;
    quantity: number;
    expiryDate?: string;
    location : string;
    date: string;
    brandName?:string;
    productName?:string;
    reason?:string;
    captureImages: ICaptureImage[]; 
}

interface ILiveSnack {
    snack: Types.ObjectId;
    status: "available" | "not available";
}
  
export interface ILiveSnacksCreate {
    snacks: ILiveSnack[];
    remark?: string;
    rating?: number;
    captureImages: ICaptureImage[]; 
    location:string;
    date:string;
}

interface IAreaAudit {
    snackNames?: string;
    hygiene: "good" | "bad";
    rating?: number;
    // captureImages?: ICaptureImage[];
    remark?: string;
}

interface ISnackAreaAudit extends IAreaAudit {
}
  
export interface InsideShopCreate {
    [key:string] :IAreaAudit;
    // teaCounter: IAreaAudit;
    // dining: IAreaAudit;
    // handWash: IAreaAudit;
    // juiceBar: IAreaAudit;
    // snackCounter: ISnackAreaAudit;
    // dustbin: IAreaAudit;
    // liveSnackDisplay: IAreaAudit;
    // hotCounter: IAreaAudit;
    // normalCounter: IAreaAudit;
    // frontView: IAreaAudit;
    // location:string;
    // date:string;
};

export interface IKitchenInsideAudit {
    available?: "available" | "not available";
    brandName?:string;
    hygiene: "good" | "bad";
    rating?: number;
    remark?: string;
    // captureImages?: ICaptureImage[];
}

export interface KitchenInsideAuditCreate{
    [key:string]:IKitchenInsideAudit;
}

interface IKitchenOutsideAudit extends IKitchenInsideAudit{}

export interface KitchenOutsideAuditCreate {
    [key:string]:IKitchenOutsideAudit;
}

interface wallBrandingAudit {
    available?: "available" | "not available";
    billerCount?: number;
    rating?: number;
    remark?: string;
}

export interface wallBrandingAuditCreate {
    [key:string]:wallBrandingAudit;
}

export interface employeeAuditCreate {
    count:number;
    names:string;
    area:"kitchen"|"tea counter"|"sales"|"cash counter"|"cleaning"|"security"
}

export interface IPaintingCreate{
    fan: "good" | "bad";
    light: "good" | "bad";
    celling: "good" | "bad";
    wallPainting: "good" | "bad";
    floorTail: "good" | "bad";
    remark?: string;
    rating?: number;
    location:string;
    date:string;
    // captureImages: ICaptureImage[]; 
}

interface IWearNotWear {
    wear: number;
    notWear: number;
  }
  
export interface UniformAuditCreate{
    cap: IWearNotWear;
    apron: IWearNotWear;
    cort: IWearNotWear;
    gloves: IWearNotWear;
    remark: string;
    rating: number;
}