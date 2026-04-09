import mongoose from "mongoose";

const shopSchema = new mongoose.Schema(
  {
    shopName: {
      type: String,
      // lowercase :true,
      required: true,
    },
    shopPhoto :{
      type :String,
    },
    ownerName :{
      type : String,
      // lowercase :true,
      required: true,
    },
    propertyType: {
      type:String,
      enum:["own","rent"],
      required:true,
    },
    phone:{
      type:Number,
      required:true,
    },
    email:{
      type : String,
      unique:true,
      required :true,
      lowercase :true
    },
    onBoardingDate: {
      type: String,
      // required : true,
    },
    renewalDate:{
      type : String,
      required: true
    },
    address :{
      type : String,
      // lowercase :true,
      required: true
    },
    district :{
      type : String,
      // lowercase :true,
      required: true
    },
    state :{
      type : String,
      // lowercase :true,
      required: true
    },
    country :{
      type : String,
      // lowercase :true,
      required: true
    },
    pincode :{
      type : String,
      required: true
    },
    location: {
      type: String,
      required: true,
    },
    franchiseType:{
      type: String,
      // lowercase :true,
      // required: true,
    },
    ebCard:{
      type: String,
      // required: true,
    },
    fssiCertificateNo :{ 
      type : String,
      // required:true
    },
    fssiRenewalDate :{ 
      type : String,
      // required:true
    },
    commercialAgree:{
      type: String,
    },
    gstCertificate:{
      type: String,
    },
    rentalAgree:{
      type: String,
    },
  },
  { timestamps: true }
);

const Shop = mongoose.model("Shop", shopSchema);

export default Shop;
