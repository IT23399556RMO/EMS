import React, { useEffect, useState } from 'react';
import { fetchDepartments, getEmployees } from '../../utils/EmployeeHelper';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaUser } from 'react-icons/fa';

const Add = () => {

    const getToday = () => {
        return new Date().toISOString().slice(0, 10); // yyyy-mm-dd
    };
    const getMinDate = () => {
        const y = new Date().getFullYear() // yyyy-01
        return `${y}-01-01`;
    };
    const getPayMonth = () => {
        return new Date().toISOString().slice(0, 7); // yyyy-mm
    };
    const getMinMonth = () => {
        const y = new Date().getFullYear() // yyyy-01
        return `${y}-01`;
    };

    const [salary, setSalary] = useState({
        employeeId: '',
        basicSalary: '',
        allowances: '',
        deductions: '',
        month: '',
        payDate: ''
    });
    const [departments, setDepartments] = useState([]);
    const [employees, setEmployees] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const getDepartments = async () => {
            const deps = await fetchDepartments();
            setDepartments(deps || []);
        };
        const initDates = () => {
            setSalary(prev => ({
                ...prev,
                month: getPayMonth(),
                payDate: getToday() // default dob is 18 years ago
            }));
        };
        initDates();
        getDepartments();
    }, []);

    const handleDepartment = async (e) => {
        const emps = await getEmployees(e.target.value);
        // API returns array of employee documents (populated)
        setEmployees(emps || []);
    }

    const handleChange = (e) => {
        const { name, value } = e.target;
        setSalary((prevData) => ({ ...prevData, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post(`http://localhost:5000/api/salary/add`, salary, {
                headers: { "Authorization": `Bearer ${localStorage.getItem('token')}`, }
            });
            if (response.data.success) {
                navigate("/admin-dashboard/salary-list");
            }
        }
        catch (error) {
            alert(error.response?.data?.error || error.message);
        }
    }

    return (
        <>
            {departments ? (
                <div>
                    {/* Headbar section */}
                    <div className="flex relative justify-between items-center bg-gray-800 h-14 -mt-14 px-6 my_font_family">
                        <h3 className="text-white">Add New Salary Information</h3>
                    </div>
                    {/* Form section */}
                    <div className="p-6">
                        <div className="max-w-4xl mt-10 bg-white p-8 rounded-md shadow-md">
                            <h3 className="my_font_family font-bold mb-6">Add new salary information</h3>
                            <form onSubmit={handleSubmit} className='space-y-6'>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700"> Department</label>
                                        <select name="department" onChange={handleDepartment}
                                            className="mt-1 p-2 block w-full border rounded-md" required>
                                            <option value="">Select Department</option>
                                            {departments.map((dep) => (<option key={dep._id} value={dep._id}> {dep.dep_name} </option>))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700"> Employee</label>
                                        <select name="employeeId" value={salary.employeeId} onChange={handleChange}
                                            className="mt-1 p-2 block w-full border rounded-md" required>
                                            <option value="">Select Employee</option>
                                            {employees.map((emp) => (<option key={emp._id} value={emp._id}> {emp.employeeId} </option>))}
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Basic Salary</label>
                                        <input type="number" name="basicSalary" value={salary.basicSalary} min={0} onChange={handleChange}
                                            placeholder="Basic Salary" className="mt-1 p-2 block w-full border rounded-md" required step={0.01} pattern='^\d+(\.\{1,2})?$'/>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Allowance</label>
                                        <input type="number" name="allowances" value={salary.allowances} min={0} onChange={handleChange}
                                            placeholder="Allowance" className="mt-1 p-2 block w-full border rounded-md" required step={0.01} pattern='^\d+(\.\{1,2})?$'/>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Deductions</label>
                                        <input type="number" name="deductions" value={salary.deductions} min={0} onChange={handleChange}
                                            placeholder="Deductions" className="mt-1 p-2 block w-full border rounded-md" required step={0.01} pattern='^\d+(\.\{1,2})?$'/>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                    <label className="block text-sm font-medium text-gray-700">Related Month</label>
                                        <input type="month" name="month" value={salary.month} onChange={handleChange} min={getMinMonth()} max={getPayMonth()}
                                            className="mt-1 p-2 block w-full border rounded-md" required />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Pay Date</label>
                                        <input type="date" name="payDate" value={salary.payDate} onChange={handleChange} min={getMinDate()} max={getToday()}
                                            className="mt-1 p-2 block w-full border rounded-md" required />
                                    </div>
                                </div>
                                <div className='flex space-x-6'>
                                    <button type="submit" className="px-4 py-1 border border-2 border-blue-200 rounded text-white text-xs bg-blue-600 hover:border-blue-400">
                                        Add Salary
                                    </button>
                                    <button onClick={() => navigate('/admin-dashboard/salary-list')} className="px-4 py-1 border border-2 border-gray-200 rounded text-xs hover:border-gray-300">
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            ) : <div>Loading...</div>}
        </>
    );
};

export default Add;