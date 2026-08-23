import React from 'react'
import { FaBuilding, FaCalendarAlt, FaTachometerAlt,FaMoneyBillWave,FaUsers, FaCog, FaQuestion, FaPowerOff, FaMoneyBillAlt } from 'react-icons/fa'
import { NavLink } from 'react-router-dom'
import { useNavigate } from 'react-router-dom';

import { useState } from "react";
import { useAuth } from '../../context/authContext'
import ConfirmModal from "../common/ConfirmModal";

const AdminSidebar = () => {

   const {user, logout}=useAuth()

   const navigate = useNavigate();

   const selectDashboard = () => {
       if(user.role === "admin"){
           navigate('/admin-dashboard/settings')
       }else{
           navigate('/employee-dashboard/settings')
       }
   }


  return (
    <div className="fixed text-white bg-black flex h-screen w-48 my_font_family">
      <div className='flex flex-col h-auto justify-between'>
 
         <div>
            {/* Sidebar image & top links */}
            <div id="sidebar_head">
               <h3 className='text-center font-larger text-black h-14 font-bold'>INFORMATION<br/><span>Management System</span></h3>
            </div>
            <div className="p-4">                                             
               <NavLink to="/admin-dashboard" className={({isActive})=>`${isActive ? "bg-gray-800":" "}
                     flex items-center space-x-4 px-4 rounded border border-black hover:border-gray-300`} end>   
                  <FaTachometerAlt/> <span>Dashboard </span>
               </NavLink>
               <NavLink to="/admin-dashboard/employee-list" className={({isActive})=>`${isActive ? "bg-gray-800":" "} 
                     flex items-center space-x-4 px-4 rounded border border-black hover:border-gray-300`}>
                  <FaUsers/> <span>Employees</span>
               </NavLink>
               <NavLink to="/admin-dashboard/department-list" className={({isActive})=>`${isActive ? "bg-gray-800":" "}
                     flex items-center space-x-4 px-4 rounded border border-black hover:border-gray-300`}> 
                  <FaBuilding/> < span>Departments</span>
               </NavLink>
               <NavLink to="/admin-dashboard/leave-list" className={({isActive})=>`${isActive ? "bg-gray-800":" "}
                     flex items-center space-x-4 px-4 rounded border border-black hover:border-gray-300`}>
                     <FaCalendarAlt/> <span>Leaves </span>
               </NavLink>
               <NavLink to="/admin-dashboard/salary-list" className={({isActive})=>`${isActive ? "bg-gray-800":" "}
                     flex items-center space-x-4 px-4 rounded border border-black hover:border-gray-300`}>
                     <FaMoneyBillWave/> <span>Salaries</span>
               </NavLink>
               <NavLink to="/admin-dashboard/payrollrun-list" className={({isActive})=>`${isActive ? "bg-gray-800":" "}
                     flex items-center space-x-4 px-4 rounded border border-black hover:border-gray-300`}>
                     <FaMoneyBillAlt/> <span>Payroll Runs</span>
               </NavLink>
            </div>
         </div>

         {/* Sidebar bottom links */}
         <div>
            <div className="p-4">                                             
               <NavLink to="/admin-dashboard/settings" onClick={() => selectDashboard} 
                  className={({isActive})=>`${isActive ? "bg-gray-800":" "} flex items-center space-x-4 px-4 rounded border border-black hover:border-gray-300`} end>   
                  <FaCog/> <span>Settings </span>
               </NavLink>
               <NavLink to="/admin-dashboard/help"
                  className={({isActive})=>`${isActive ? "bg-gray-800":" "}  flex items-center space-x-4 px-4 rounded border border-black hover:border-gray-300`}>
                  <FaQuestion/> <span>Help</span>
               </NavLink>
            </div>
         </div>

      </div>
    </div>
  )
}

export default AdminSidebar;