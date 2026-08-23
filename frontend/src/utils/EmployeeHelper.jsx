import axios from "axios";
import React, { useState } from 'react';
import { useNavigate } from "react-router-dom";
import { FaCalendarDay, FaUserTie, FaMoneyBillWave, FaPenAlt, FaTrashAlt } from 'react-icons/fa'
import ConfirmModal from "../components/common/ConfirmModal";

export const columns=[
    {name:"No.",selector:(row)=>row.sno ,sortable:true,},
    {name:"Image",selector:(row)=>row.profileImage ,},
    {name:"Name",selector:(row)=>row.name ,sortable:true,},
    {name:"Emp ID",selector:(row)=>row.employeeId ,sortable:true,},
    {name:"Department",selector:(row)=>row.dep_name ,sortable:true,},
    {name:"Phone",selector:(row)=>row.phone ,},
    {name:"E-mail",selector:(row)=>row.email ,},
    {name:"Action",selector:(row)=>row.action ,center:"true", width:'220px'},
];

export const fetchDepartments = async() => {
    let departments;
    try{
        const response=await axios.get("http://localhost:5000/api/department",{
            headers:{"Authorization":`Bearer ${localStorage.getItem('token')}`,},
        });
        if(response.data.success){
            departments=response.data.departments
        }
    }
    catch(error) {     
        if(error.response && !error.response.data.success){
            alert(error.response.data.error);
        }
    }
    return departments || []
};

export const getEmployees = async(id) => {
    let employees;
    try{
        const response=await axios.get(`http://localhost:5000/api/employee/department/${id}`,{
            headers:{"Authorization":`Bearer ${localStorage.getItem('token')}`, },
        });
        console.log(response)
        if(response.data.success){
            employees=response.data.employees
        }
    }
    catch(error) { 
        if(error.response && !error.response.data.success){
            alert(error.response.data.error);
        }
    }
    return employees;
};

export const EmployeeButtons = ({Id, onEmployeeDelete}) => {

    const navigate = useNavigate();
    const [showConfirm, setShowConfirm] = useState(false);
    const [selectedId, setSelectedId] = useState(null);

    const openDeleteModal = (id) => {
        setSelectedId(id);
        setShowConfirm(true);
    };

    const confirmDelete = async () => {
        try {
            const response = await axios.delete(`http://localhost:5000/api/employee/${selectedId}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });

            if (response.data.success) {
                if (typeof onEmployeeDelete === "function") {
                    onEmployeeDelete();
                } else {
                    window.location.reload();
                }
            }
        } catch (error) {
            if (error.response && !error.response.data.success) {
                alert(error.response.data.error);
            } else {
                alert("Server error while deleting employee");
            }
        } finally {
            setShowConfirm(false);
        }
    };

    return(
        /* Employee related operation buttons */
        <div className="flex space-x-1">
            <div id="bt_section">
                <button id="bt_button" className="px-2 py-1 bg-white text-orange-600 border-2 border-orange-200 hover:border-pink-700"
                    onClick={()=>navigate(`/admin-dashboard/employee/${Id}`)}> <FaUserTie/> </button>
                <div id="bt_text" className="absolute my_font_family text-xs font-bold ml-8 px-1 border-2 border-black bg-white"><p>View</p></div>
            </div>
            <div id="bt_section">
                <button id="bt_button" className="px-2 py-1 bg-white text-blue-600 border-2 border-blue-200 hover:border-pink-700"
                    onClick={()=>navigate(`/admin-dashboard/employee/${Id}/edit`) }> <FaPenAlt/> </button>
                <div id="bt_text" className="absolute my_font_family text-xs font-bold ml-8 px-1 border-2 border-black bg-white"><p>Edit</p></div>
            </div>
            <div id="bt_section">
                <button id="bt_button" className="px-2 py-1 bg-white text-yellow-600 border-2 border-yellow-200 hover:border-pink-700"
                    onClick={()=>navigate(`/admin-dashboard/employees/salary-list/${Id}`) }> <FaMoneyBillWave/> </button>
                <div id="bt_text" className="absolute my_font_family text-xs font-bold ml-8 px-1 border-2 border-black bg-white"><p>Salaries</p></div>
            </div>
            <div id="bt_section">
                <button id="bt_button" className="px-2 py-1 bg-white text-teal-600 border-2 border-teal-200 hover:border-pink-700"
                    onClick={()=>navigate(`/admin-dashboard/employee/leave-list/${Id}`)}> <FaCalendarDay/> </button>
                <div id="bt_text" className="absolute my_font_family text-xs font-bold ml-8 px-1 border-2 border-black bg-white"><p>Leaves</p></div>
            </div>
            <div id="bt_section">
                <button  id="bt_button"  className="px-2 py-1 bg-white text-red-600 border-2 border-red-200 hover:border-pink-700"
                    onClick={() => openDeleteModal(Id)}> <FaTrashAlt/>  </button>
                <div id="bt_text" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white"><p>Delete</p></div>
            </div>
            {/* Delete employee - confirm modal */}
            <ConfirmModal show={showConfirm}
                message="Do you want to delete ?"
                onConfirm={confirmDelete} onCancel={() => setShowConfirm(false)}/>
        </div>
    )
};