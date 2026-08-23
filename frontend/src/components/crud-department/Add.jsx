import React, { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify';
import { MESSAGES } from '../common/Messages';

const AddDepartment = () => {
    const [department, setDepartment] = useState({
        dep_name: '',
        description: '',
        manager: '',
    })

    const navigate = useNavigate()

    const handleChange = (e) => {
        const { name, value } = e.target
        setDepartment({ ...department, [name]: value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            const response = await axios.post(
                'http://localhost:5000/api/department/add',
                department,
                { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
            )
            if (response.data.success) {
                toast.success(MESSAGES.DEPARTMENT_ADD_SUCCESS); // New department added successfully
                setTimeout(() => navigate('/admin-dashboard/department-list'), 900);
                // optionally clear form (not strictly necessary if navigating)
                return;
            }else {
                toast.error(response?.data?.error || MESSAGES.DEPARTMENT_ADD_FAILED); // Failed to add new department
            }
        }
        catch (error) {
            toast.error(error.response?.data?.error || MESSAGES.DEPARTMENT_ADD_FAILED); // Failed to add new department
        }
    }

    return (
        <div>
            {/* Headbar section */}
            <div className="flex relative justify-between items-center bg-gray-800 h-14 -mt-14 px-6 my_font_family">
                <h3 className="text-white">Add New Department Information</h3>
            </div>
            {/* Form section */}
            <form onSubmit={handleSubmit}  className='max-w-xl p-6 m-6 mx-auto space-y-4 bg-white rounded-md shadow-md'>
                <h3 className="my_font_family font-bold">Add new department information</h3>
                <div>
                    <label htmlFor="dep_name" className="text-sm font-medium text-gray-700">
                        Department Name
                    </label>
                    <input type="text" name="dep_name" onChange={handleChange}
                        pattern="[A-Za-z ]+" title='Name should contain only letters.' 
                        placeholder="Department name" className="mt-1 w-full p-2 border rounded-md" required />
                </div>
                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                        Description
                    </label>
                    <textarea name="description" onChange={handleChange}
                        rows="4" placeholder="Description" className="mt-1 p-2 block w-full border rounded-md" required />
                </div>
                <div>
                    <label htmlFor="manager" className="text-sm font-medium text-gray-700">
                        Manager Name
                    </label>
                    <input type="text" name="manager" onChange={handleChange}
                        pattern="[A-Za-z ]+" title='Name should contain only letters.' 
                        placeholder="Assigned manager name" className="mt-1 w-full p-2 border rounded-md" required />
                </div>  
                <div className='flex space-x-6'>
                    <button type="submit" className="px-4 py-1 border border-2 border-blue-200 rounded text-white text-xs bg-blue-600 hover:border-blue-400">
                        Add Department
                    </button>
                    <button onClick={() => navigate('/admin-dashboard/department-list')} className="px-4 py-1 border border-2 border-gray-200 rounded text-xs hover:border-gray-400">
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    )
}

export default AddDepartment