import Department from "../models/Department.js";
import Employee from "../models/Employee.js";
import Leave from "../models/Leave.js";
import Salary from "../models/Salary.js";

const getSummary = async (req, res) => {
    try {
        // ==================== BASIC COUNTS ====================
        const totalEmployees = await Employee.countDocuments();
        const totalDepartments = await Department.countDocuments();

        // NEW EMPLOYEES THIS MONTH
        const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        const newEmployeesThisMonth = await Employee.countDocuments({
            createdAt: { $gte: startOfMonth }
        });

        // EMPLOYEES PER DEPARTMENT
        const employeesByDept = await Employee.aggregate([
            {
                $lookup: {
                    from: "departments",
                    localField: "department",
                    foreignField: "_id",
                    as: "dept"
                }
            },
            { $unwind: "$dept" },
            {
                $group: {
                    _id: "$dept.dep_name",
                    count: { $sum: 1 }
                }
            }
        ]);

        // ==================== TOTAL SALARY SUMMARY ====================
        const totalSalaries = await Employee.aggregate([
            { $group: { _id: null, totalSalary: { $sum: "$salary" } } }
        ]);

        // HIGHEST & AVERAGE SALARY
        const salaryStats = await Employee.aggregate([
            {
                $group: {
                    _id: null,
                    maxSalary: { $max: "$salary" },
                    avgSalary: { $avg: "$salary" }
                }
            }
        ]);

        // ==================== GENDER SUMMARY ====================
        const genderStats = await Employee.aggregate([
            { $group: { _id: "$gender", count: { $sum: 1 } } }
        ]);
        const genderSummary = {
            male: genderStats.find(g => g._id === "Male")?.count || 0,
            female: genderStats.find(g => g._id === "Female")?.count || 0,
        };

        // ==================== AGE GROUP DISTRIBUTION ====================
        const allEmployees = await Employee.find({}, { dob: 1 });

        const calcAge = dob => {
            if (!dob) return 0;
            const diff = Date.now() - dob.getTime();
            return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
        };
        let ageGroups = {
            "18-25": 0,
            "25-32": 0,
            "32-39": 0,
            "39-46": 0,
            "46-53": 0,
            "53+": 0
        };
        allEmployees.forEach(emp => {
            const age = calcAge(emp.dob);
            if (age >= 18 && age <= 25) ageGroups["18-25"]++;
            else if (age > 25 && age <= 32) ageGroups["25-32"]++;
            else if (age > 32 && age <= 39) ageGroups["32-39"]++;
            else if (age > 39 && age <= 46) ageGroups["39-46"]++;
            else if (age > 46 && age <= 53) ageGroups["46-53"]++;
            else if (age > 53) ageGroups["53+"]++;
        });
        // Convert to array for Pie Chart
        const ageGroupsArray = Object.entries(ageGroups).map(([_id, count]) => ({
            _id,
            count
        }));

        // ==================== LEAVE SUMMARY ====================
        const employeeAppliedForLeave = await Leave.distinct('employeeId');
        const leaveStatus = await Leave.aggregate([
            { $group: { _id: "$status", count: { $sum: 1 } } }
        ]);
        const leaveTypeGroup = await Leave.aggregate([
            { $group: { _id: "$leaveType", count: { $sum: 1 } } }
        ]);

        const totalLeaves = await Leave.countDocuments();

        // Monthly leaves count — group by year + month (stable sorting)
        const monthlyLeavesAgg = await Leave.aggregate([
            {
            $group: {
                _id: { year: { $year: "$startDate" }, month: { $month: "$startDate" } },
                count: { $sum: 1 }
            }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } },
            {
            $project: {
                _id: "$_id.month", // month number 1..12
                year: "$_id.year",
                count: 1
            }
            }
        ]);

        // Get counts by leaveType + status in one aggregation
        const leaveTypeStatus = await Leave.aggregate([
            {
                $group: {
                    _id: { leaveType: "$leaveType", status: "$status" },
                    count: { $sum: 1 }
                }
            }
        ]);

        const getTypeStatusCount = (type, status) =>
            leaveTypeStatus.find(i => i._id.leaveType === type && i._id.status === status)?.count || 0;

        const leaveSummary = {
            applied: employeeAppliedForLeave.length,
            approved: leaveStatus.find(l => l._id === "Approved")?.count || 0,
            rejected: leaveStatus.find(l => l._id === "Rejected")?.count || 0,
            pending: leaveStatus.find(l => l._id === "Pending")?.count || 0,

            sickLeaves: leaveTypeGroup.find(l => l._id === "Sick Leave")?.count || 0,
            casualLeaves: leaveTypeGroup.find(l => l._id === "Casual Leave")?.count || 0,
            annualLeaves: leaveTypeGroup.find(l => l._id === "Annual Leave")?.count || 0,

            // Per type + status
            sick_pending: getTypeStatusCount("Sick Leave", "Pending"),
            sick_approved: getTypeStatusCount("Sick Leave", "Approved"),
            sick_rejected: getTypeStatusCount("Sick Leave", "Rejected"),

            casual_pending: getTypeStatusCount("Casual Leave", "Pending"),
            casual_approved: getTypeStatusCount("Casual Leave", "Approved"),
            casual_rejected: getTypeStatusCount("Casual Leave", "Rejected"),

            annual_pending: getTypeStatusCount("Annual Leave", "Pending"),
            annual_approved: getTypeStatusCount("Annual Leave", "Approved"),
            annual_rejected: getTypeStatusCount("Annual Leave", "Rejected"),
        };

        //  EMPLOYEES ON LEAVE TODAY
        const today = new Date();
        const onLeaveToday = await Leave.countDocuments({
            status: "Approved",
            startDate: { $lte: today },
            endDate: { $gte: today }
        });

        // Most leaves applied employee (by number of leave records)
        const mostLeavesAgg = await Leave.aggregate([
            { $group: { _id: "$employeeId", totalLeaves: { $sum: 1 } } },
            { $sort: { totalLeaves: -1 } },
            { $limit: 1 },
            {
                $lookup: {
                    from: "employees",
                    localField: "_id",
                    foreignField: "_id",
                    as: "employee"
                }
            },
            { $unwind: { path: "$employee", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 0,
                    employeeId: "$_id",
                    totalLeaves: 1,
                    name: "$employee.name",
                    email: "$employee.email",
                    department: "$employee.department"
                }
            }
        ]);

        const mostLeavesEmployee = mostLeavesAgg[0] || null;

        // Least leaves applied employee (among employees who applied at least 1 leave)
        const leastLeavesAgg = await Leave.aggregate([
            { $group: { _id: "$employeeId", totalLeaves: { $sum: 1 } } },
            { $sort: { totalLeaves: 1 } },
            { $limit: 1 },
            {
                $lookup: {
                    from: "employees",
                    localField: "_id",
                    foreignField: "_id",
                    as: "employee"
                }
            },
            { $unwind: { path: "$employee", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 0,
                    employeeId: "$_id",
                    totalLeaves: 1,
                    name: "$employee.name",
                    email: "$employee.email",
                    department: "$employee.department"
                }
            }
        ]);
        
        const monthlyLeaves = monthlyLeavesAgg.map(m => ({ _id: m._id, count: m.count, year: m.year }));
        const leastLeavesEmployee = leastLeavesAgg[0] || null;

        // ==================== RETURN SUMMARY ====================
        return res.status(200).json({
            success: true,
            totalEmployees,
            totalDepartments,
            employeesByDepartment: employeesByDept,
            newEmployeesThisMonth,
            genderSummary,
            ageGroups: ageGroupsArray,
            onLeaveToday,
            totalLeaves,
            leaveSummary,
            monthlyLeaves,
            totalSalary: totalSalaries[0]?.totalSalary || 0,
            highestSalary: salaryStats[0]?.maxSalary || 0,
            averageSalary: salaryStats[0]?.avgSalary?.toFixed(2) || 0,
            mostLeavesEmployee,    // { employeeId, totalLeaves, name, email, department } or null
            leastLeavesEmployee    // { employeeId, totalLeaves, name, email, department } or null
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, error: "Dashboard summary error" });
    }
};

export { getSummary };
