import mongoose,{Types} from 'mongoose';
import bcrypt from 'bcrypt'

const auditorSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        lowercase : true,
        unique: true
    },
    phone: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum : ['auditor','super-admin'],
        default: 'auditor'
    },
    password:{
        type:String,
        required:true
    },
    address: {
        type: String,
        required: true
    },
    documentType:{
        type: String,
        enum:['aadhar','pan'],
        required: true
    },
    documentUrl:{
        type: String,
        // required: true
    },
    profile:{
        type: String,
        default : ""
    },
    route:{
        type:Types.ObjectId,
        // required:true
    },
    routes:[{
        type:Types.ObjectId,
        ref:"Route",
        required:true
    }],
    old_set:{
        type:[Number],
        default:[]
    },
    isFirstLogin:{
        type:Boolean,
        default:true
    },
    drivingLicenseNo:{
        type:String,
        required:true
    },
    drivingLicense:{
        type:String,
    },
    drivingLicenseExpiryDate:{
        type:String,
        required:true
    }
},
{
    timestamps:true
}
);

auditorSchema.pre("save", async function (next) {
    const auditor = this;
  
    if (!auditor.isModified("password")) return next();
  
    try {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(auditor.password, salt);
      auditor.password = hashedPassword;
      next();
    } catch (error:unknown) {
      next((error as Error));
    }
});
  
auditorSchema.methods.comparePassword = async function (candidatePassword:string) {
    try {
      const isMatch = await bcrypt.compare(candidatePassword, this.password);
      return isMatch;
    } catch (error) {
      throw error;
    }
};

const Auditor = mongoose.model('Auditor', auditorSchema);

auditorSchema.index({ email: 1 }, { unique: true });
auditorSchema.index({ phone: 1 });
auditorSchema.index({ route: 1 });

export default Auditor