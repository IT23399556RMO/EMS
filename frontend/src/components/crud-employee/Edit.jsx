import React, { useEffect, useState } from 'react';
import { fetchDepartments } from '../../utils/EmployeeHelper';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import { FaUser , FaBuilding } from 'react-icons/fa'
import { toast } from 'react-toastify';
import { MESSAGES } from '../common/Messages';

const EditEmployee = () => {
    const [employee, setEmployee] = useState({
        name: '',
        address: '',
        nic: '',
        phone: '',
        email: '',
        dob: '',
        gender: '',
        maritalStatus: '',
        department: '',
        designation: '',
        type: '',
        employeeId: '',
        startedDate: '',
        salary: 0
    });
    const [departments, setDepartments] = useState([]);
    const navigate = useNavigate();
    const { id } = useParams();

    useEffect(() => {
        const getDepartments = async () => {
            const deps = await fetchDepartments();
            setDepartments(deps);
        };
        getDepartments();
    }, []);

    useEffect(() => {
        const fetchEmployee = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/employee/${id}`, {
                    headers: { "Authorization": `Bearer ${localStorage.getItem('token')}` },
                });

                if (response.data.success) {
                    const emp = response.data.employee;
                    setEmployee({
                        name: emp.userId.name,
                        address: emp.address,
                        nic: emp.nic,
                        phone: emp.phone,
                        email: emp.userId.email,
                        dob: new Date(emp.dob).toISOString().slice(0, 10),
                        gender: emp.gender,
                        maritalStatus: emp.maritalStatus,
                        department: emp.department._id || emp.department,
                        designation: emp.designation,
                        type: emp.type,
                        employeeId: emp.employeeId,
                        startedDate: new Date(emp.startedDate).toISOString().slice(0, 10),
                        salary: emp.salary,
                        profileImage: (
                            <img className="w-10 h-10 mx-2 border rounded-full" alt="Profile"
                                src={ emp.userId && emp.userId.profileImage ? `http://localhost:5000/uploads/${emp.userId.profileImage}` : '/default-profile.png' }/>
                        ),
                    });
                }else {
                    toast.error(response?.data?.error || MESSAGES.EMPLOYEE_UPDATE_FAILED); // Failed to update employee
                }
            }
            catch (error) {
                toast.error(error.response?.data?.error || MESSAGES.EMPLOYEE_UPDATE_FAILED); // Failed to update employee
            }
        };
        fetchEmployee();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEmployee(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.put(`http://localhost:5000/api/employee/${id}`, employee, {
                headers: { "Authorization": `Bearer ${localStorage.getItem('token')}` },
            });

            if (response.data.success) {
                toast.success(MESSAGES.EMPLOYEE_UPDATE_SUCCESS); // Employee updated successfully
                setTimeout(() => navigate("/admin-dashboard/employee-list"), 900);
            } else {
                toast.error(response.data.error || MESSAGES.EMPLOYEE_UPDATE_FAILED); // Failed to update employee
            }
        }
        catch (error) {
            toast.error(error.response?.data?.error || MESSAGES.EMPLOYEE_UPDATE_FAILED); // Failed to update employee
        }
    };

    return (
    <>
        {departments.length && employee ? (
            <div>
                {/* Headbar section */}
                <div className="flex relative justify-between items-center bg-gray-800 h-14 -mt-14 px-6 my_font_family">
                    <div className="flex items-center text-white">
                        <h3 className="bg-gray-800">Edit Employee Information : </h3>
                        {employee.profileImage}
                        <h3 className="text-white">{employee.name}</h3>
                    </div>
                </div>
                {/* Form section */}
                <form onSubmit={handleSubmit} className='p-6 m-6 space-y-6 bg-white rounded-md shadow-md'>
                    <label className="flex w-full bg-gray-900 text-white font-semibold my_font_family items-center rounded"><FaUser className='mx-2'/> Personel Information</label>
                    <div className='grid grid-cols-2 gap-4'>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Name</label>
                            <input type="text" name="name" value={employee.name} onChange={handleChange}
                                pattern="[A-Za-z ]+" title='Name should contain only letters.'
                                placeholder="Employee name" className="mt-1 p-2 block w-full border rounded-md" required/>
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
                                pattern="^([0-9]{9}[vVxX]|[0-9]{12})$" maxLength={12} title='NIC should contain 12 digits or 9 digits with v letter.'
                                 placeholder="NIC or License number" className="mt-1 p-2 block w-full border rounded-md" required />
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
                                placeholder="Enter email" className="mt-1 p-2 block w-full border rounded-md" required
                            />
                        </div>
                    </div>
                    <div className='grid grid-cols-4 gap-4'>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Date of Birth</label>
                            <input type="date" name="dob" value={employee.dob} onChange={handleChange}
                                className="mt-1 p-2 block w-full border rounded-md" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Gender</label>
                            <select
                                name="gender" value={employee.gender} onChange={handleChange}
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
                    <label className="flex w-full bg-gray-900 text-white font-semibold my_font_family items-center rounded"><FaBuilding className='mx-2'/> Employeement Information</label>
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
                    </div>
                    <div className='grid grid-cols-4 gap-4'>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Employeement Starting Date</label>
                            <input type="date" name="startedDate" value={employee.startedDate} onChange={handleChange}
                                className="mt-1 p-2 block w-full border rounded-md" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Salary</label>
                            <div className='flex items-center'>
                                <label className="block px-2 text-sm font-medium">LKR</label>
                                <input type="number" name="salary" value={employee.salary}
                                    onChange={handleChange} placeholder="Basic salary amount"
                                    className="mt-1 p-2 block w-full border rounded-md" required />
                            </div>
                        </div>
                    </div>
                    <div className='flex space-x-6'>
                        <button type="submit" className="px-4 py-1 border border-2 border-blue-200 rounded text-white text-xs bg-blue-600 hover:border-blue-400">
                            Edit Employee
                        </button>
                        <button onClick={() => navigate('/admin-dashboard/employee-list')} className="px-4 py-1 border border-2 border-gray-200 rounded text-xs hover:border-gray-300">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        ) : (
            <div>Loading...</div>
        )}
    </>
    );
};

export default EditEmployee;