import mongoose, { Schema } from "mongoose"

const binSchema = new Schema({
    modelName: {
        type : String,
        required : [true,"Please provide model name"]
    },
    data : {
        type : Object,
        required : true
    }
},{
    timestamps: true
})

const Bin = mongoose.model('Bin',binSchema)

export default Bin;