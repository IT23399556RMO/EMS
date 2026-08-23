import multer from 'multer';
import Employee from "../models/Employee.js";
import User from "../models/User.js";
import Leave from "../models/Leave.js";
import Salary from "../models/Salary.js";
import bcrypt from 'bcrypt';
import path from "path";
import Department from '../models/Department.js';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/uploads");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

/* ------------------------
   Add employee
   ------------------------ */
const addEmployee = async (req, res) => {
  try {
    const {
      name, address, nic, phone, email, employeeId, dob, gender,
      maritalStatus, designation, department, type, startedDate, salary, password, role
    } = req.body;

    const user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ success: false, error: "User already registered" });
    }

    const hashPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      name,
      email,
      password: hashPassword,
      role,
      profileImage: req.file ? req.file.filename : ""
    });
    const savedUser = await newUser.save();

    const newEmployee = new Employee({
      userId: savedUser._id,
      address, nic, phone, dob, gender, maritalStatus, designation,
      department, type, employeeId, startedDate, salary
    });
    await newEmployee.save();

    return res.status(200).json({ success: true, message: "New employee added successfully" });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ success: false, error: "Add employee server error" });
  }
};

/* ------------------------
   Get employees (all OR filtered by query param ?department=)
   - Backwards compatible: returns { success:true, employees }
   ------------------------ */
const getEmployees = async (req, res) => {
  try {
    const { department } = req.query;
    const filter = {};
    if (department) filter.department = department;

    const employees = await Employee.find(filter)
      .populate('userId', { password: 0 })
      .populate('department', 'dep_name');

    return res.status(200).json({ success: true, employees });
  } catch (error) {
    console.error('getEmployees', error);
    return res.status(500).json({ success: false, error: "Get employees server error" });
  }
};

/* ------------------------
   Get single employee (by id or by userId fallback)
   ------------------------ */
const getEmployee = async (req, res) => {
  const { id } = req.params;
  try {
    let employee = await Employee.findById({ _id: id })
      .populate('userId', { password: 0 })
      .populate('department', 'dep_name');

    if (!employee) {
      employee = await Employee.findOne({ userId: id })
        .populate('userId', { password: 0 })
        .populate('department', 'dep_name');
    }
    return res.status(200).json({ success: true, employee });
  } catch (error) {
    console.error('getEmployee', error);
    return res.status(500).json({ success: false, error: "Get employee server error" });
  }
};

/* ------------------------
   Update employee
   ------------------------ */
const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name, address, nic, phone, email, dob, gender, maritalStatus,
      department, designation, type, employeeId, startedDate, salary
    } = req.body;

    const employee = await Employee.findById({ _id: id });
    if (!employee) return res.status(404).json({ success: false, error: "Employee not found" });

    const user = await User.findById({ _id: employee.userId });
    if (!user) return res.status(404).json({ success: false, error: "User not found" });

    await User.findByIdAndUpdate({ _id: employee.userId }, { name });
    await Employee.findByIdAndUpdate({ _id: id }, {
      address, nic, phone, email, dob, gender, maritalStatus,
      department, designation, type, employeeId, startedDate, salary
    });

    return res.status(200).json({ success: true, message: "Employee updated successfully" });
  } catch (error) {
    console.error('updateEmployee', error);
    return res.status(500).json({ success: false, error: "Update employees server error" });
  }
};

/* ------------------------
   Delete employee (and related user, leaves, salaries)
   ------------------------ */
const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params; // employee id
    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({ success: false, error: "Employee not found" });
    }

    // store ids
    const empId = employee._id;
    const userId = employee.userId;

    // delete related leaves and salaries
    await Leave.deleteMany({ employeeId: empId });
    await Salary.deleteMany({ employeeId: empId });

    // delete employee
    await Employee.findByIdAndDelete(empId);

    // delete related user account
    if (userId) {
      await User.findByIdAndDelete(userId);
    }
    return res.status(200).json({ success: true, message: "Employee and related user deleted successfully" });
  }
  catch (error) {
    console.error("Delete employee error:", error);
    return res.status(500).json({ success: false, error: "Delete employee server error" });
  }
};

/* ------------------------
   Helper: fetch employees by department id (route param)
   GET /api/employee/department/:id
   ------------------------ */
const fetchEmployeesByDepId = async (req, res) => {
  const { id } = req.params;
  try {
    const employees = await Employee.find({ department: id })
      .populate('userId', { password: 0 })
      .populate('department', 'dep_name');
    return res.status(200).json({ success: true, employees });
  } catch (error) {
    console.error('fetchEmployeesByDepId', error);
    return res.status(500).json({ success: false, error: "FetchEmployeesByDepId server error" });
  }
};

/* ------------------------
   Exports
   ------------------------ */
export {
  addEmployee,
  upload,
  getEmployees,
  getEmployee,
  updateEmployee,
  deleteEmployee,
  fetchEmployeesByDepId
};