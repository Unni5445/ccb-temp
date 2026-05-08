import mongoose, { Types } from "mongoose";

const captureImageSchema = new mongoose.Schema({
  imageUrl: {
    type: String,
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  date: {
    type: String,
    required:true
  },
});

const teaAuditSchema = new mongoose.Schema({
  quality: {
    type: String,
    enum: ["good", "bad"],
    required: true,
  },
  color: {
    type: String,
    enum: ["light", "perfect", "dark"],
    required: true,
  },
  sugarLevel: {
    type: String,
    enum: ["high", "low", "perfect"],
    required: true,
  },
  temperature: {
    type: String,
    enum: ["hot", "warm", "cold"],
    required: true,
  },
  aroma: {
    type: String,
    enum: ["excellent", "bad"],
    required: true,
  },
  taste: {
    type: String,
    enum: ["excellent", "bad"],
    required: true,
  },
  remark: {
    type: String,
    default: "",
    trim: true,
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  captureImages: [captureImageSchema],
});

const liveSnacksSchema = new mongoose.Schema({
  snacks: [
    {
      snack: {
        type: Types.ObjectId,
        ref: "Snack",
        required: true,
      },
      status: {
        type: String,
        enum: ["available", "not available"],
        required: true,
      },
    },
  ],
  remark: {
    type: String,
    default: "",
    trim: true,
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  captureImages: [captureImageSchema],
});

const bakeryProductSchema = new mongoose.Schema({
  product: {
    type: Types.ObjectId,
    ref: "Product",
  },
  brandName:{
    type:String,
    lowercase:true
  },
  productName:{
    type:String,
    lowercase:true
  },
  quantity: {
    type: Number,
    required: true,
  },
  expiryDate: {
    type: Date,
  },
  reason:{
    type:String,
  },
  captureImages: [captureImageSchema],
});

const areaAuditSchema = new mongoose.Schema({
  snackNames: {
    type: String,
  },
  available:{
    type: String,
    enum: ["yes", "no",""],
    default:""
  },
  hygiene: {
    type: String,
    enum: ["good", "bad",""],
    // required: true,
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  captureImages: [captureImageSchema],
  remark: {
    type: String,
    default: "",
  },
});

const insideKitchenAreaSchema = new mongoose.Schema({
  available:{
    type: String,
    enum: ["yes", "no",""],
    default:""
  },
  hygiene: {
    type: String,
    enum: ["good", "bad",""],
    // required: true,
  },
  brandName: {
    type: String,
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  remark: {
    type: String,
    default: "",
  },
  captureImages: [captureImageSchema],
});

const kitchenOutsideAuditSchema = new mongoose.Schema({
  available: {
    type: String,
    enum: ["yes", "no",""],
    default:"",
  },
  hygiene: {
    type: String,
    enum: ["good", "bad",""],
    // required: true,
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  remark:{
    type:String,
    default:""
  },
  captureImages: [captureImageSchema],
});

const wallBrandAuditSchema = new mongoose.Schema({
  available: {
    type: String,
    enum: ["yes", "no",""],
    default:""
  },
  remark: {
    type: String,
    default: "",
  },
  pillarCount:{
    type: Number
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  captureImages: [captureImageSchema],
});

const uniformAuditSchema = new mongoose.Schema({
  // totalEmployees: {
  //   type: Number,
  //   required: true,
  // },
  cap:{
    wear: {
      type: Number,
      required: true,
    },
    notWear: {
      type: Number,
      required: true,
    },
  },
  apron:{
    wear: {
      type: Number,
      required: true,
    },
    notWear: {
      type: Number,
      required: true,
    },
  },
  cort:{
    wear: {
      type: Number,
      required: true,
    },
    notWear: {
      type: Number,
      required: true,
    },
  },
  gloves:{
    wear: {
      type: Number,
      required: true,
    },
    notWear: {
      type: Number,
      required: true,
    },
  },
  tShirt:{
    wear: {
      type: Number,
    },
    notWear: {
      type: Number,
    },
  },
  remark: {
    type: String,
    default: "",
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
});

const paintingSchema = new mongoose.Schema({
  fan: {
    type: String,
    enum: ["good", "bad"],
    required: true,
  },
  light: {
    type: String,
    enum: ["good", "bad"],
    required: true,
  },
  celling: {
    type: String,
    enum: ["good", "bad"],
    required: true,
  },
  wallPainting: {
    type: String,
    enum: ["good", "bad"],
    required: true,
  },
  floorTail: {
    type: String,
    enum: ["good", "bad"],
    required: true,
  },
  remark: { type: String, default: "" },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  captureImages: [captureImageSchema],
});

const auditSchema = new mongoose.Schema(
  {
    shop: {
      type: Types.ObjectId,
      ref: "Shop",
      required: true,
    },
    auditDate: {
      type: Date,
      required: true,
    },
    auditor: {
      type: Types.ObjectId,
      ref: "Auditor",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "in progress", "completed"],
      default: "pending",
    },
    checkInTime: {
      type: Date,
    },
    checkInLocation: {
      lat: { type: Number },
      lng: { type: Number },
      address: { type: String },
    },
    checkOutTime: {
      type: Date,
    },
    checkOutLocation: {
      lat: { type: Number },
      lng: { type: Number },
      address: { type: String },
    },
    loginIP: {
      type: String,
    },
    auditIPs: [
      {
        section: { type: String },
        ip: { type: String },
        timestamp: { type: Date, default: Date.now },
      },
    ],
    teaAudit: teaAuditSchema,
    coffeeAudit: teaAuditSchema,
    liveSnacks: liveSnacksSchema,
    bakeryProducts: [bakeryProductSchema],
    insideShop: {
      teaCounter : areaAuditSchema,
      dining: areaAuditSchema,
      handWash: areaAuditSchema,
      juiceBar: areaAuditSchema,
      snackCounter: areaAuditSchema,
      dustbin: areaAuditSchema,
      liveSnackDisplay :areaAuditSchema,
      hotCounter:areaAuditSchema,
      normalCounter:areaAuditSchema,
      frontView:areaAuditSchema,
      iceCreamCounter:areaAuditSchema
    },
    insideKitchen: {
      snackMaking: insideKitchenAreaSchema,
      milkFreezer: insideKitchenAreaSchema,
      grinder: insideKitchenAreaSchema,
      sink: insideKitchenAreaSchema,
      workTable: insideKitchenAreaSchema,
      kitchenFloor: insideKitchenAreaSchema,
      exhaustFan: insideKitchenAreaSchema,
      kitchenLight: insideKitchenAreaSchema,
    },
    outsideKitchen: {
      shopBoard: kitchenOutsideAuditSchema,
      lollipopStandArea: kitchenOutsideAuditSchema,
    },
    wallBranding: {
      menuBrand: wallBrandAuditSchema,
      map: wallBrandAuditSchema,
      bunzoSection: wallBrandAuditSchema,
      bakshanamSection: wallBrandAuditSchema,
      pillarBranding: wallBrandAuditSchema,
    },
    employees: [
      {
        count: {
          type: Number,
          required: true,
        },
        names: {
          type: String,
          required: true,
        },
        area: {
          type: String,
          enum: [
            "kitchen",
            "tea counter",
            "sales",
            "cash counter",
            "cleaning",
            "security",
          ],
          required: true,
        },
      },
    ],
    painting: paintingSchema,
    stock: {
      captureImages: [captureImageSchema],
      remark: {
        type: String,
        default: "",
      },
      fifoFollowed: {
        type: String,
        default: "",
      },
      criticalDeviation: {
        type: String,
        default: "",
      },
    },
    uniformSection: uniformAuditSchema,
    total_items_checked: {
      type: Number,
      required: true,
      default: 0,
    },
    comment: {
      type: String,
      default: "",
      trim: true,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    audioRecord: {
      recordUrl: {
        type: String,
      },
      date: {
        type: Date
      },
    },
    signaturedBy: {
      type: String,
      enum: ["owner", "employee"],
    },
    signaturedName: {
      type: String,
    },
    signature: {
      type: String,
    },
    inTime : {
      type: Date,
    },
    outTime : {
      type: Date,
    }
  },
  { timestamps: true }
);

auditSchema.pre("save", function (next) {
  if (!this.isNew && this.status === "pending") {
    this.status = "in progress";
    this.inTime = new Date()
  }
  next();
});

auditSchema.index({ shop: 1, auditDate: -1 });
auditSchema.index({ auditor: 1, auditDate: -1 });
auditSchema.index({ status: 1 });
auditSchema.index({ auditDate: -1 });
auditSchema.index({ rating: 1 });

const Audit = mongoose.model("Audit", auditSchema);
export default Audit;
