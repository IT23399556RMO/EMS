import Employee from '../models/Employee.js';
import Leave from '../models/Leave.js'

// add leave by employee
const addLeave = async(req,res) => {
   try{
      const{userId,leaveType,startDate,endDate,days,reason}=req.body

      if(new Date(startDate)>new Date(endDate)){
         return res.status(400).json({success: false, error: "startDate <= endDate"})
      }
      const employee = await Employee.findOne({userId})
      if(!employee){
         return res.status(404).json({success: false, error: "Employee not found"})
      }
      const newLeave = new Leave({ employeeId:employee._id,leaveType,startDate,endDate,days,reason })
      await newLeave.save()
      return res.status(200).json({success:true})
   }
   catch(error){
      console.log(error.message)
      return res.status(500).json({success:false,error:"Add leave server error"})
   }
}

// list specific employee's leaves
const getLeave = async(req,res) => {
   try {
      const { id, role } = req.params;
      let leaves = [];
      let employee = null

      if (role === 'employee') {
         const emp = await Employee.findOne({ userId: id });
         if (!emp) {
            return res.status(200).json({ success: true, leaves: [], employee:null });
         }
         employee = emp.userId

         leaves = await Leave.find({ employeeId: emp._id }).populate({
            path:"employeeId",
            populate:[ {path:'userId',select:'name profileImage'} ]
         })
      } else {
         const emp = await Employee.findById(id).populate('userId','name profileImage')
         if (!emp) {
            return res.status(404).json({ success:false, error:"Employee not found"});
         }
         employee = emp.userId

         leaves = await Leave.find({ employeeId: id }).populate({
            path:"employeeId",
            populate:[ {path:'userId',select:'name profileImage'} ]
         })
      }
      return res.status(200).json({ success: true, leaves, employee});
   }
   catch(error){
     console.log(error.message);
     return res.status(500).json({ success: false, error: "Get leave server error" });
   }
 }

// list all leaves for admin
const getLeaves = async(req,res)=>{
   try{
      //const {id} = req.params;
      const leaves = await Leave.find().populate({
         path:"employeeId",
         populate:[ {path:'department',select:'dep_name'} , {path:'userId',select:'name profileImage'} ]
      })
      return res.status(200).json({success:true,leaves})
   }
   catch(error){
      console.log(error.message)
      return res.status(500).json({success:false,error:"Get leaves get server error"})
   }
}

// view single leave by employee | admin
const getLeaveDetail = async(req,res) => {
   try{
      const {id} = req.params;
      const leave = await Leave.findById({_id:id}).populate({
         path:"employeeId",
         populate:[ {path:'department',select:'dep_name',} ,{path:'userId',select:'name profileImage'} ]
      })
      return res.status(200).json({success:true,leave})
   }
   catch(error){   
      console.log(error.message)
      return res.status(500).json({success:false,error:"Get leave detail server error"})
   }
}

// hange leave status by admin
const updateLeave = async(req,res) => {
   try{
      const {id} = req.params;
      const leave = await Leave.findByIdAndUpdate({_id:id},{status:req.body.status,updatedAt: Date.now()})
      if(!leave){
         return res.status(404).json({success:false,error:"Leave not founded"})
      }
      return res.status(200).json({success:true})
   }
   catch(error){     
      console.log(error.message)
      return res.status(500).json({success:false,error:"Update leave server error"})
   }
}

// update leave by employee
const updateLeaveEmp = async (req, res) => {
   try {
      const { id } = req.params;
      const { leaveType,startDate,endDate,days,reason } = req.body;

      await Leave.findByIdAndUpdate({ _id: id }, { leaveType,startDate,endDate,days,reason,updatedAt: Date.now() });
      return res.status(200).json({ success: true });
   }
   catch (error) {
      return res.status(500).json({ success: false, error: "Update leave server error" });
   }
}

// delete leave by employee
const deleteLeave = async (req, res) => {
   try {
      const { id } = req.params;
      const leave = await Leave.findById(id);
      if (!leave) {
         return res.status(404).json({ success: false, error: "Leave not found" });
      }
      await Leave.findByIdAndDelete(id);
      return res.status(200).json({ success: true, message: "Leave deleted successfully" });
   } 
   catch (error) {
      console.error("Delete leave error:", error);
      return res.status(500).json({ success: false, error: "Delete leave server error" });
   }
};


export {addLeave,getLeave,getLeaves,getLeaveDetail,updateLeave,updateLeaveEmp,deleteLeave}