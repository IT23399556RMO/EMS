import { useNavigate } from "react-router-dom"
import React, { useState } from 'react';
import { FaEye, FaPenAlt, FaTrashAlt, FaCalendarDay  } from 'react-icons/fa'
import ConfirmModal from "../components/common/ConfirmModal";
import axios from "axios"


/* For AdminView - admin view all employees' leave list *************************************/
export const columns=[
    { name: "No.", selector:(row) =>row.sno,sortable:true, },
    { name: "Name", selector:(row) =>row.name, sortable:true, },
    { name: "Department", selector:(row) =>row.department, sortable:true, },
    { name: "Leave type", selector:(row) =>row.leaveType, sortable:true, },
    { name: "From", selector: row => row.startDate },
    { name: "To", selector: row => row.endDate },
    { name: "Days", selector:(row) =>row.days, sortable:true, },
    { name: "Status", selector:(row) =>row.status, sortable:true, },
    { name: "Action", selector:(row) =>row.action, center:'true' },
]
export const LeaveButtons = ({Id}) => {
    const navigate = useNavigate();
    const handleView = (id) => {
        navigate(`/admin-dashboard/leave/${id}`);
    };

    return(
        /* Leave related operation buttons */
        <div className="flex space-x-1">
            <div id="bt_section">
                <button id="bt_button" className="px-2 py-1 bg-white text-orange-600 border-2 border-orange-200 hover:border-pink-700"
                    onClick={()=>handleView(Id)}> <FaEye/> </button>
                <div id="bt_text" className="absolute my_font_family text-xs font-bold ml-8 px-1 border-2 border-black bg-white"><p>View</p></div>
            </div>
        </div>
    );
};


/* For EmployeeView - employee view own leave list *************************************/
export const columnsEmpView = [
    { name: "No.", selector: row => row.sno,sortable:true, },
    { name: "Leave type", selector: row => row.leaveType, sortable:true, },
    { name: "Reason", selector: row => row.reason, grow: 2 },
    { name: "From", selector: row => row.startDate },
    { name: "To", selector: row => row.endDate },
    { name: "Days", selector:(row) =>row.days, sortable:true, },
    { name: "Status", selector: row => row.status, sortable:true, },
    { name: "Action", selector:(row) =>row.action, center:'true', },
];
export const EmpLeaveButtons = ({Id,onLeaveDelete}) => {
    const navigate=useNavigate();
    const [showConfirm, setShowConfirm] = useState(false);
    const [selectedId, setSelectedId] = useState(null);

    const openDeleteModal = (id) => {
        setSelectedId(id);
        setShowConfirm(true);
    };

    const confirmDelete = async () => {
        try {
            const response = await axios.delete(`http://localhost:5000/api/leave/${selectedId}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });

            if (response.data.success) {
                if (typeof onLeaveDelete === "function") {
                    onLeaveDelete();
                } else {
                    window.location.reload();
                }
            }
        } catch (error) {
            if (error.response && !error.response.data.success) {
                alert(error.response.data.error);
            } else {
                alert("Server error while deleting leave");
            }
        } finally {
            setShowConfirm(false);
        }
    };

    return(
        /* Leave related operation buttons */
        <div className="flex space-x-1">
            <div id="bt_section">
                <button id="bt_button" className="px-2 py-1 bg-white text-blue-600 border-2 border-blue-200 hover:border-pink-700"
                    onClick={()=>navigate(`/employee-dashboard/leave/${Id}/edit`) }> <FaPenAlt/> </button>
                <div id="bt_text" className="absolute my_font_family text-xs font-bold ml-8 px-1 border-2 border-black bg-white"><p>Edit</p></div>
            </div>
            <div id="bt_section">
                <button id="bt_button" className="px-2 py-1 bg-white text-red-600 border-2 border-red-200 hover:border-pink-700"
                    onClick={() => openDeleteModal(Id)}> <FaTrashAlt/> </button>
                <div id="bt_text" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white"><p>Delete</p></div>
            </div>
            {/* Delete leave - confirm modal */}
            <ConfirmModal show={showConfirm}
                message="Do you want to delete ?"
                onConfirm={confirmDelete} onCancel={() => setShowConfirm(false)}/>
        </div>
    );
};

/* For AdminView - admin view selected employee's leave list *************************************/
export const columnsAdmView = [
    { name: "No.", selector: row => row.sno,sortable:true, },
    { name: "Leave type", selector: row => row.leaveType, sortable:true, },
    { name: "Reason", selector: row => row.reason, grow: 2 },
    { name: "From", selector: row => row.startDate },
    { name: "To", selector: row => row.endDate },
    { name: "Days", selector:(row) =>row.days, sortable:true, },
    { name: "Status", selector: row => row.status, sortable:true, },
    { name: "Action", selector:(row) =>row.action2, center:'true', },
];
export const AdminLeaveButtons = ({Id}) => {
    const navigate = useNavigate();
    const handleView = (id) => {
        navigate(`/admin-dashboard/leave/${id}`,
            { state: {from: "employee"}
        });
    };

    return(
        /* Leave related operation buttons */
        <div id="bt_section">
            <button id="bt_button" className="px-2 py-1 bg-white text-orange-600 border-2 border-orange-200 hover:border-pink-700"
                onClick={()=>handleView(Id)}> <FaEye/> </button>
            <div id="bt_text" className="absolute my_font_family text-xs font-bold ml-8 px-1 border-2 border-black bg-white"><p>View</p></div>
        </div>
    );
};
