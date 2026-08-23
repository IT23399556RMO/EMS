import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema({

    userId:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
    employeeId:{type:String,required:true,unique:true},

    nic:{type:String},
    phone:{type:String},
    address: {type:String},
    dob:{type:Date},
    gender:{type:String},
    maritalStatus:{type:String},

    designation:{type:String},
    department:{type:mongoose.Schema.Types.ObjectId,ref:"Department",required:true},
    type:{type:String},
    startedDate:{type:Date},
    salary:{type:Number,required:true},

    createdAt:{type:Date,default:Date.now},
    updatedAt:{type:Date,default:Date.now},

});

const Employee = mongoose.model("Employee",employeeSchema);
export default Employee;