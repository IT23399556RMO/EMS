import Salary from '../models/Salary.js'
import Employee from '../models/Employee.js'

const addSalary = async (req, res) => {
  try {
    // accept either 'allowances' or legacy 'allowance' from frontend
    const { employeeId, basicSalary, allowances, allowance, deductions,month ,payDate } = req.body;
    // basic validation
    if (!employeeId) {
      return res.status(400).json({ success: false, error: "employeeId is required" });
    }
    if (!payDate) {
      return res.status(400).json({ success: false, error: "payDate is required" });
    }
    // ensure employee exists
    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({ success: false, error: "Employee not found" });
    }
    // parse numeric fields safely (fallback to 0)
    const bSalary = Number(basicSalary) || 0;
    const allow = Number(allowances ?? allowance) || 0;
    const ded = Number(deductions) || 0;
    const totalSalary = bSalary + allow - ded;

    const newSalary = new Salary({ employeeId, basicSalary: bSalary, allowances: allow, deductions: ded,
                                  netSalary: totalSalary, month: new Date(month), payDate: new Date(payDate)
    });
    await newSalary.save();
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Add salary error:", error);
    return res.status(500).json({ success: false, error: "Salary add server error" });
  }
}

const addSalariesBulk = async (req, res) => {
  try {
    const { salaries } = req.body;
    if (!Array.isArray(salaries) || salaries.length === 0) {
      return res.status(400).json({ success: false, error: 'No salaries provided' });
    }

    // Build docs: normalize month to first day UTC, compute netSalary, minimal validation
    const docs = [];
    for (const s of salaries) {
      if (!s.employeeId) continue;
      // ensure employee exists (optional quick check)
      const empExists = await Employee.exists({ _id: s.employeeId });
      if (!empExists) continue;

      // Normalize month -> Date(YYYY,MM-1,1)
      const m = s.month ? new Date(s.month) : null;
      if (m) { m.setDate(1); m.setHours(0,0,0,0); }
      // payDate fallback to end-of-month if not provided
      const payDate = s.payDate ? new Date(s.payDate) : (m ? new Date(m.getFullYear(), m.getMonth()+1, 0) : new Date());

      const basic = Number(s.basicSalary || s.basic || 0);
      const allowances = Number(s.allowances || 0);
      const deductions = Number(s.deductions || 0);
      const netSalary = basic + allowances - deductions;

      docs.push({
        employeeId: mongoose.Types.ObjectId(s.employeeId),
        basicSalary: basic, allowances, deductions, netSalary,
        month: m, payDate
      });
    }

    if (docs.length === 0) {
      return res.status(400).json({ success:false, error: 'No valid salary documents to insert (check employee IDs)' });
    }

    // Insert many; ordered:false so duplicates won't abort the whole batch
    let inserted = [];
    try {
      inserted = await Salary.insertMany(docs, { ordered: false });
    } catch (err) {
      // insertMany with ordered:false may still throw on duplicate keys; we handle below
      // We'll inspect inserted documents from err if available
      if (err && err.insertedDocs) inserted = err.insertedDocs;
      // continue to return partial success
    }

    const insertedCount = inserted.length || 0;
    return res.status(200).json({
      success: true,
      insertedCount,
      message: `Inserted ${insertedCount} salaries. ${salaries.length - insertedCount} skipped/failed.`
    });

  } catch (error) {
    console.error('addSalariesBulk error:', error);
    // If duplicate key error occurs and wasn't swallowed, provide readable message
    if (error.code === 11000) {
      return res.status(409).json({ success:false, error: 'Duplicate salary for employee+month detected' });
    }
    return res.status(500).json({ success:false, error: 'Bulk add failed' });
  }
};

const getSalary = async(req,res) => {
  try{
    const {id ,role}=req.params;
    let salary;

    if (role === "admin") {
      // when admin passes an employee _id
      salary = await Salary.find({employeeId: id}).sort({_id: 1}).populate({
        path:"employeeId", populate:{path:"userId", select:"name profileImage"}
      });
    } else {
      // when role is employee => id is user._id, find employee then salary
      const employee = await Employee.findOne({userId: id});
      if (!employee) {
        return res.status(200).json({ success: true, salary: [] });
      }
      salary = await Salary.find({employeeId: employee._id}).sort({_id: 1}).populate({
        path:"employeeId", populate:{path:"userId", select:"name profileImage"}
      });
    }
    return res.status(200).json({success:true,salary})
  }
  catch(error){
    console.error("Get salary error:", error);
    return res.status(500).json({success:false,error:"Salary get server error"})
  }
}

const getAllSalaries = async (req, res) => {
  try {
    // req.user should be set by your authMiddleware (ensure it sets req.user)
    const requester = req.user; // { _id, role, ... }
    if (!requester) return res.status(401).json({ success: false, error: "Unauthorized" });
    let salaryRecords;

    if (requester.role === "admin") {
      // all salary records for admin
      salaryRecords = await Salary.find({})
        .sort({ _id: 1 })
        .populate({
          path: "employeeId",
          populate: { path: "userId", select: "name profileImage" }
        });
    } else {
      // employee role: find the Employee doc then return its salary records
      const employee = await Employee.findOne({ userId: requester._id });
      if (!employee) {
        return res.status(200).json({ success: true, salary: [] });
      }
      salaryRecords = await Salary.find({ employeeId: employee._id })
        .sort({ _id: 1 })
        .populate({
          path: "employeeId",
          populate: { path: "userId", select: "name profileImage" }
        });
    }
    return res.status(200).json({ success: true, salary: salaryRecords });
  } catch (error) {
    console.error("getAllSalaries error:", error);
    return res.status(500).json({ success: false, error: "Salary get all server error" });
  }
};

export { addSalary, addSalariesBulk, getSalary, getAllSalaries };