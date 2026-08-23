import React, { useEffect,useState } from 'react'
import { useAuth } from '../../context/authContext';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import { FaCheckCircle, FaHourglassHalf, FaTimesCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { MESSAGES } from '../common/Messages';

const Edit = () => {

    const { user } = useAuth();
    const { id } = useParams();
    const navigate = useNavigate();

    const getToday = () => {
        return new Date().toISOString().slice(0, 10); // yyyy-mm-dd
    };

    const [leave, setLeave] = useState({
        userId: user._id,
        leaveType: '',
        startDate: '',
        endDate: '',
        days: '',
        reason: '',
        status: ''
    });

    useEffect(() => {
        const fetchLeave = async() => {
        try{
            const response=await axios.get(`http://localhost:5000/api/leave/detail/${id}`,{
              headers:{"Authorization":`Bearer ${localStorage.getItem('token')}`},
            });
    
            if(response.data.success){
                const l = response.data.leave;
                setLeave({
                    leaveType: l.leaveType,
                    startDate: new Date(l.startDate).toISOString().slice(0, 10),
                    endDate: new Date(l.endDate).toISOString().slice(0, 10),
                    days : l.days,
                    reason: l.reason,
                    status: l.status
                })
            } else {
                toast.error(response?.data?.error || MESSAGES.LEAVE_UPDATE_FAILED); // Failed to update leave
            }
        }
        catch (error) {
            toast.error(error.response?.data?.error || MESSAGES.LEAVE_UPDATE_FAILED); // Failed to update leave
        }
        };
        fetchLeave();
      },[id]);

      const handleChange = (e) => {
        const { name, value } = e.target;

        setLeave((prevState) => {

            const updatedLeave = { ...prevState, [name]: value }
            const start = new Date(updatedLeave.startDate)
            const end = new Date(updatedLeave.endDate)

            if( !isNaN(start.getTime()) && !isNaN(end.getTime()) && end>=start) {
                const msPerDay = 1000*60*60*24
                const diffDays = Math.ceil((end-start)/msPerDay) +1
                updatedLeave.days = diffDays
            } else {
                updatedLeave.days = 1
            }
            return updatedLeave
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.put(`http://localhost:5000/api/leave/edit/${id}`, leave, {
                headers: { "Authorization": `Bearer ${localStorage.getItem('token')}` },
            });

            if (response.data.success) {
                toast.success(MESSAGES.LEAVE_UPDATE_SUCCESS); // Leave updated successfully
                setTimeout(() => navigate(`/employee-dashboard/leave-list/${user._id}`), 900);
            } else {
                toast.error(response.data.error || MESSAGES.LEAVE_UPDATE_FAILED); // Failed to update leave
            }
        }
        catch (error) {
            toast.error(error.response?.data?.error || MESSAGES.LEAVE_UPDATE_FAILED); // Failed to update leave
        }
    }

    return (
        <div>
            {/* Headbar section */}
            <div className="flex relative justify-between items-center bg-gray-800 h-14 -mt-14 px-6 my_font_family">
                <h3 className="text-white bg-gray-800 w-full">Edit Leave Information</h3>
            </div>
            {/* Form section */}   
            <form onSubmit={handleSubmit} className='max-w-xl p-6 m-6 mx-auto space-y-4 bg-white rounded-md shadow-md'>
                <h3 className="my_font_family font-bold">Edit leave information</h3>

                { leave.status==='Pending' && 
                    <div className="flex items-center space-x-2 text-yellow-500 text-sm font-semibold">
                        <FaHourglassHalf/><p>Status : Pending ~ Still you can edit leave information</p>
                    </div>
                }
                { leave.status==='Approved' &&
                    <div className="flex items-center space-x-2 text-green-500 text-sm font-semibold">
                        <FaCheckCircle/><p>Status : Approved ~ You can't edit leave information anymore</p>
                    </div>
                }
                { leave.status==='Rejected' &&
                    <div className="flex items-center space-x-2 text-red-500 text-sm font-semibold">
                        <FaTimesCircle/><p>Status: Rejected ~ You can't edit leave information anymore</p>
                    </div>
                }
                <div>
                    <label className="block text-sm font-medium text-gray-700">Leave Type</label>
                    <select name="leaveType" value={leave.leaveType} onChange={handleChange}
                        className="mt-1 p-2 block w-full border border-gray-300 rounded-md" required>
                        <option value="">Select Leave</option>
                        <option value="Sick Leave">Sick Leave</option>
                        <option value="Casual Leave">Casual Leave</option>
                        <option value="Annual Leave">Annual Leave</option>
                    </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">From Date</label>
                        <input type="date" name="startDate" value={leave.startDate} onChange={handleChange} min={getToday()}
                            className="mt-1 p-2 block w-full border border-gray-300 rounded-md" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">To Date</label>
                        <input type="date" name="endDate" value={leave.endDate} onChange={handleChange} min={leave.startDate}
                            className="mt-1 p-2 block w-full border border-gray-300 rounded-md" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Number of days</label>
                        <input type="number" name="days" value={leave.days} onChange={handleChange} readOnly
                            className="mt-1 p-2 block w-full border border-gray-300 rounded-md" required/>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <textarea name="reason" value={leave.reason} onChange={handleChange}
                        placeholder="Reason for leave" className="mt-1 p-2 block w-full border border-gray-300 rounded-md"/>
                </div>
                <div className='flex space-x-6'>

                    { leave.status==="Pending" && (
                        <button type="submit" className="px-4 py-1 border border-2 border-blue-200 rounded text-white text-xs bg-blue-600 hover:border-blue-400">
                            Edit Leave
                        </button>
                    )}
                    <button onClick={() => navigate(`/employee-dashboard/leave-list/${user._id}`)}
                        className="px-4 py-1 border border-2 border-gray-200 rounded text-xs hover:border-gray-300">
                        Back
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Edit