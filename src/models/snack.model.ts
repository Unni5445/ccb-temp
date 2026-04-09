import mongoose from "mongoose";

const snackSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true
    }
},{
    timestamps:true
})

const Snack = mongoose.model('Snack',snackSchema)
export default Snack