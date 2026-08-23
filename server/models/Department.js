import mongoose from "mongoose";
import Employee from "./Employee.js";
import Leave from "./Leave.js";
import Salary from "./Salary.js";
import User from "./User.js";

// Define the schema for the Department model
const departmentSchema = new mongoose.Schema({
    dep_name:{type:String,required:true},
    description:{type:String},
    manager:{type:String},
    dep_emps:{type:Number},
    
    createdAt:{type:Date,default:Date.now},
    updatedAt:{type:Date,default:Date.now}
})

// Document middleware: when you call doc.deleteOne()
departmentSchema.pre("deleteOne",{document:true, query:false}, async function(next) {
    try{
        // find employees that belong to this department
        const employees = await Employee.find({ department: this._id });

        // employee object ids
        const empIds = employees.map(emp => emp._id);

        // corresponding user ids (emp.userId stores the User _id)
        const userIds = employees.map(emp => emp.userId).filter(Boolean);

        // delete employees that belong to this department
        await Employee.deleteMany({ department: this._id });

        // delete related leaves and salaries for those employees
        if (empIds.length > 0) {
            await Leave.deleteMany({ employeeId: { $in: empIds } });
            await Salary.deleteMany({ employeeId: { $in: empIds } });
        }

        // delete related user accounts for those employees
        if (userIds.length > 0) {
            await User.deleteMany({ _id: { $in: userIds } });
        }

        next();
    }
    catch(error){
        next(error);
    }
});

// Query middleware: when you call Department.findOneAndDelete(...) or findByIdAndDelete(...)
departmentSchema.pre("findOneAndDelete", async function(next) {
    try {
        // 'this' is the query. get the doc to be deleted
        const docToDelete = await this.model.findOne(this.getQuery());
        if (!docToDelete) {
            return next();
        }

        const employees = await Employee.find({ department: docToDelete._id });
        const empIds = employees.map(emp => emp._id);
        const userIds = employees.map(emp => emp.userId).filter(Boolean);

        await Employee.deleteMany({ department: docToDelete._id });

        if (empIds.length > 0) {
            await Leave.deleteMany({ employeeId: { $in: empIds } });
            await Salary.deleteMany({ employeeId: { $in: empIds } });
        }

        if (userIds.length > 0) {
            await User.deleteMany({ _id: { $in: userIds } });
        }

        next();
    } catch (err) {
        next(err);
    }
});

const Department = mongoose.model("Department",departmentSchema)
export default Department;