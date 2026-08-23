import Department from "../models/Department.js";

const addDepartment = async (req, res) => {
    try {
        const { dep_name, description, manager } = req.body;
        const dep_emps = 0
        const newDep = new Department({ dep_name, description, manager, dep_emps });
        await newDep.save();
        return res.status(200).json({ success: true, department: newDep });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Server error in add department" });
    }
}

const getDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const department = await Department.findById(id);
        return res.status(200).json({ success: true, department });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Server error in get department" });
    }
}

const getDepartments = async (req, res) => {
    try {
        const departments = await Department.aggregate([ {
                $lookup: {
                    from: "employees",
                    localField: "_id",
                    foreignField: "department",
                    as: "employees"
                }
            }, {
                $addFields: { dep_emps: { $size: "$employees" } }
            }, {
                $project: { employees: 0 }
            }
        ]);

        res.status(200).json({success: true, departments });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, error: "Error fetching departments" });
    }
};

const updateDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const { dep_name, description, manager } = req.body;
        const updatedDep = await Department.findByIdAndUpdate(
            id,
            { dep_name, description, manager },
            { new: true } // return updated doc
        );
        return res.status(200).json({ success: true, updatedDep });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Server error in update department" });
    }
}

const deleteDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const department = await Department.findById(id);
        if (!department) {
            return res.status(404).json({ success: false, error: "Department not found" });
        }

        // Use document deleteOne so document middleware runs
        await department.deleteOne();

        return res.status(200).json({ success: true, deletedDep: department });
    } catch (error) {
        console.error("Delete department error:", error);
        return res.status(500).json({ success: false, error: "Server error in delete department" });
    }
}

export { addDepartment, getDepartments, getDepartment, updateDepartment, deleteDepartment };