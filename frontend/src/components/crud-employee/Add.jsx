import React, { useEffect, useState } from 'react';
import { fetchDepartments } from '../../utils/EmployeeHelper';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaUser , FaBuilding } from 'react-icons/fa'
import { toast } from 'react-toastify';
import { MESSAGES } from '../common/Messages';

const AddEmployee = () => {

    const getToday = () => {
        return new Date().toISOString().slice(0, 10); // yyyy-mm-dd
    };
    const getDateYearsAgo = (years) => {
        const d = new Date();
        d.setFullYear(d.getFullYear() - years);
        return d.toISOString().slice(0, 10);
    };
    const maxAgeDate = getDateYearsAgo(60);
    const minAgeDate = getDateYearsAgo(18);
      
    const getAge = (dobStr) => {
        if (!dobStr) return 0;
        const dob = new Date(dobStr);
        const today = new Date();
        let age = today.getFullYear() - dob.getFullYear();
        const m = today.getMonth() - dob.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
        return age;
    };

    const [employee, setEmployee] = useState({
        name: '',
        address: '',
        nic: '',
        phone: '',
        email: '',
        password: '',
        dob: '',
        gender: '',
        maritalStatus: '',
        department: '',
        depId: '',
        designation: '',
        type: '',
        employeeId: '',
        startedDate: '',
        salary: '',
        role: ''
    });
    const [departments, setDepartments] = useState([]);
    const [profileImage, setProfileImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const initDates = () => {
          setEmployee(prev => ({
            ...prev,
            startedDate: getToday(),
            dob: getDateYearsAgo(18), // default dob is 18 years ago
          }));
        };
    
        const getDepartments = async () => {
          const deps = await fetchDepartments();
          setDepartments(deps);
        };
    
        initDates();
        getDepartments();
      }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEmployee((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setProfileImage(file);
        if (file) {
            setPreview(URL.createObjectURL(file));
        } else {
            setPreview(null);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            Object.keys(employee).forEach(key => formData.append(key, employee[key]));
            if (profileImage) formData.append('image', profileImage);

            const response = await axios.post('http://localhost:5000/api/employee/add', formData, {
                headers: {
                    "Authorization": `Bearer ${localStorage.getItem('token')}`,
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (response.data.success) {
                setEmployee({
                    name: '',
                    address: '',
                    nic: '',
                    phone: '',
                    email: '',
                    password: '',
                    dob: '',
                    gender: '',
                    maritalStatus: '',
                    designation: '',
                    type: '',
                    employeeId: '',
                    startedDate: '',
                    salary: '',
                    role: ''
                });
                setProfileImage(null);
                setPreview(null);
                toast.success(MESSAGES.EMPLOYEE_ADD_SUCCESS); // New employee added successfully
                setTimeout(() => navigate('/admin-dashboard/employee-list'), 900);
                // optionally clear form (not strictly necessary if navigating)
                return;
            }else {
                toast.error(response?.data?.error || MESSAGES.EMPLOYEE_ADD_FAILED); // Failed to add new employee
            }
        }
        catch (error) {
            toast.error(error.response?.data?.error || MESSAGES.EMPLOYEE_ADD_FAILED); // Failed to add new employee
        }
    };

    return (

    <div>
        {/* Headbar section */}
        <div className="flex relative justify-between items-center bg-gray-800 h-14 -mt-14 px-6 my_font_family">
            <h3 className="text-white">Add New Employee Information</h3>
        </div>
        {/* Form section */}
        <form onSubmit={handleSubmit} className='p-6 m-6 space-y-6 bg-white rounded-md shadow-md'>
            <label className="flex w-full bg-gray-900 text-white font-semibold my_font_family items-center rounded">
                <FaUser className='mx-2'/> Personel Information
            </label>
            <div className='grid grid-cols-2 gap-4'>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Name</label>
                    <input type="text" name="name" value={employee.name} onChange={handleChange} pattern="[A-Za-z ]+"
                        placeholder="Employee name" title='Name should contain only letters.'
                        className="mt-1 p-2 block w-full border rounded-md" required/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Address</label>
                    <input type="text" name="address" value={employee.address} onChange={handleChange}
                        placeholder="Residential address" className="mt-1 p-2 block w-full border rounded-md" required/>
                </div>
            </div>
            <div className='grid grid-cols-4 gap-4'>
                <div>
                    <label className="block text-sm font-medium text-gray-700">NIC Number</label>
                    <input type="text" name="nic" value={employee.nic} onChange={handleChange}
                        pattern="^([0-9]{9}[vVxX]|[0-9]{12})$" maxLength={12}
                        placeholder="NIC or License number" title='NIC should contain 12 digits or 9 digits with v letter.'
                        className="mt-1 p-2 block w-full border rounded-md text-capitalize" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Phone number</label>
                    <input type="text" name="phone" value={employee.phone} onChange={handleChange}
                        pattern="0[0-9]{9}" maxLength={10} title='phone number should start with "0" and contain 10 digits'
                        placeholder="Contact phone number" className="mt-1 p-2 block w-full border rounded-md" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <input type="email" name="email" value={employee.email} onChange={handleChange}
                        placeholder="E-mail address" className="mt-1 p-2 block w-full border rounded-md" required
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Password</label>
                    <input type="password" name="password" value={employee.password} onChange={handleChange}
                        placeholder="Temperory generated password" className="mt-1 p-2 block w-full border rounded-md" required />
                </div>
            </div>
            <div className='grid grid-cols-4 gap-4'>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Date of Birth</label>
                    <input type="date" name="dob" value={employee.dob} onChange={handleChange}
                        max={minAgeDate} min={maxAgeDate}
                        className="mt-1 p-2 block w-full border rounded-md" required/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Gender</label>
                    <select name="gender" value={employee.gender} onChange={handleChange}
                        className="mt-1 p-2 block w-full border rounded-md" required>
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Marital Status</label>
                    <select name="maritalStatus" value={employee.maritalStatus} onChange={handleChange}
                        className="mt-1 p-2 block w-full border rounded-md" required >
                        <option value="">Select Status</option>
                        <option value="Single">Single</option>
                        <option value="Married">Married</option>
                    </select>
                </div>
            </div>
            <label className="flex w-full bg-gray-900 text-white font-semibold my_font_family items-center rounded">
                <FaBuilding className='mx-2'/> Employeement Information
            </label>
            <div className='grid grid-cols-4 gap-4'>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Department</label>
                    <select name="department" value={employee.department} onChange={handleChange}
                        className="mt-1 p-2 block w-full border rounded-md" required >
                        <option value="">Select Department</option>
                        {departments.map(dep => (
                            <option key={dep._id} value={dep._id}>{dep.dep_name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Designation</label>
                    <input type="text" name="designation" value={employee.designation} onChange={handleChange}
                        pattern="[A-Za-z ]+" title='Designation should contain only letters.'
                        placeholder="Job title" className="mt-1 p-2 block w-full border rounded-md" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Employment Type</label>
                    <select name="type" value={employee.type} onChange={handleChange}
                        className="mt-1 p-2 block w-full border rounded-md" required >
                        <option value="">Select Type</option>
                        <option value="Permanent">Permanent</option>
                        <option value="Temperory">Temperory</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Employee ID</label>
                    <input type="text" name="employeeId" value={employee.employeeId} onChange={handleChange}
                        placeholder="Employee ID" className="mt-1 p-2 block w-full border rounded-md" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Employeement Starting Date</label>
                    <input type="date" name="startedDate" value={employee.startedDate} onChange={handleChange}
                        className="mt-1 p-2 block w-full border rounded-md" required max={getToday()}/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Salary</label>
                    <input type="number" name="salary" value={employee.salary} onChange={handleChange} required inputMode="decimal"
                        placeholder="Basic salary amount" className="mt-1 p-2 block w-full border rounded-md" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Role</label>
                    <select name="role" value={employee.role} onChange={handleChange}
                        className="mt-1 p-2 block w-full border rounded-md" required >
                        <option value="">Select Role</option>
                        <option value="employee">Employee</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Profile Image</label>
                    <input type="file" accept="image/*" onChange={handleFileChange} className="mt-1 block w-full" />
                    {preview && (
                        <img src={preview} alt="Preview" className="mt-3 w-32 h-32 object-cover rounded-full border" />
                    )}
                </div>
            </div>
            <div className='flex space-x-6'>
                <button type="submit" className="px-4 py-1 border border-2 border-blue-200 rounded text-white text-xs bg-blue-600 hover:border-blue-400">
                    Add Employee
                </button>
                <button onClick={() => navigate('/admin-dashboard/employee-list')} className="px-4 py-1 border border-2 border-gray-200 rounded text-xs hover:border-gray-300">
                    Cancel
                </button>
            </div>
        </form>
    </div>
    );
};

export default AddEmployee;