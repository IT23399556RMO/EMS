import axios from "axios";
import React, { useState } from 'react';
import { useNavigate } from "react-router-dom";
import { FaPenAlt, FaTrashAlt } from 'react-icons/fa'
import ConfirmModal from "../components/common/ConfirmModal";

export const columns = [
    { name: "No.", selector: (row) => row.sno,sortable:true, },
    { name: "Department name", selector: (row) => row.dep_name, sortable: true },
    { name: "Department description", selector: (row) => row.description },
    { name: "Manager name", selector: (row) => row.manager },
    { name: "Total employees", selector: (row) => row.dep_emps },
    { name: "Action", selector: (row) => row.action , center: 'true'},
];

export const DepartmentButtons = ({ Id, onDepartmentDelete }) => {

    const navigate = useNavigate();
    const [showConfirm, setShowConfirm] = useState(false);
    const [selectedId, setSelectedId] = useState(null);

    const openDeleteModal = (id) => {
        setSelectedId(id);
        setShowConfirm(true);
    };

    const confirmDelete = async () => {
        try {
            const response = await axios.delete(`http://localhost:5000/api/department/${selectedId}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
            });
            if (response.data.success) {
                onDepartmentDelete();
            }
        } catch (error) {
            if (error.response && !error.response.data.success) {
                alert(error.response.data.error);
            } else {
                alert("Server error while deleting department");
            }
        } finally {
            setShowConfirm(false);
        }
    };

    return (
        /* Department related operation buttons */
        <div className="flex space-x-1">
            <div id="bt_section">
                <button id="bt_button" className="px-2 py-1 bg-white text-blue-600 border-2 border-blue-200 hover:border-pink-700"
                    onClick={()=>navigate(`/admin-dashboard/department/${Id}/edit`) }> <FaPenAlt/> </button>
                <div id="bt_text" className="absolute my_font_family text-xs font-bold ml-8 px-1 border-2 border-black bg-white"><p>Edit</p></div>
            </div>
            <div id="bt_section">
                <button id="bt_button" className="px-2 py-1 bg-white text-red-600 border-2 border-red-200 hover:border-pink-700"
                    onClick={()=>openDeleteModal(Id)}> <FaTrashAlt/> </button>
                <div id="bt_text" className="absolute my_font_family text-xs font-bold ml-8 px-1 border-2 border-black bg-white"><p>Delete</p></div>
            </div>
            {/* Delete department - confirm modal */}
            <ConfirmModal show={showConfirm} message="Do you want to delete ?"
                onConfirm={confirmDelete} onCancel={() => setShowConfirm(false)}/>
        </div>
    )
};