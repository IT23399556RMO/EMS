import React from 'react'
import { FaBuilding, FaCalendarAlt, FaTachometerAlt, FaUser, FaQuestion, FaCog, FaPowerOff} from 'react-icons/fa'
import { NavLink } from 'react-router-dom'

import { useState } from "react";
import { useAuth } from '../../context/authContext'
import ConfirmModal from "../common/ConfirmModal";

const Sidebar = () => {

    const {user, logout}=useAuth()
    const [showLogout, setShowLogout] = useState(false);

    return (
        
        <div className="fixed text-white bg-black flex h-screen w-48 my_font_family">
            <div className='flex flex-col h-screen justify-between'>

                <div>
                    <div id="sidebar_head">
                        <h3 className='text-center font-larger text-black h-14 font-bold'>INFORMATION<br/><span>Management System</span></h3>
                    </div>
                    <div className="p-4">                                             
                        <NavLink to="/employee-dashboard" className={({isActive})=>`${isActive ? "bg-gray-800":" "}
                            flex items-center space-x-4 px-4 rounded border border-black hover:border-gray-300`} end>   
                            <FaTachometerAlt/><span>Dashboard </span>                
                        </NavLink>
                        <NavLink to={`/employee-dashboard/profile/${user._id}`} className={({isActive})=>`${isActive ? "bg-gray-800":" "}
                            flex items-center space-x-4 px-4 rounded border border-black hover:border-gray-300`}>
                            <FaUser/><span>My Profile</span>
                        </NavLink>
                        <NavLink to={`/employee-dashboard/leave-list/${user._id}`} className={({isActive})=>`${isActive ? "bg-gray-800":" "}
                            flex items-center space-x-4 px-4 rounded border border-black hover:border-gray-300`}> 
                            <FaBuilding/><span>Leaves</span>
                        </NavLink>
                        <NavLink to={`/employee-dashboard/salary/${user._id}`} className={({isActive})=>`${isActive ? "bg-gray-800":" "}
                            flex items-center space-x-4 px-4 rounded border border-black hover:border-gray-300`}>
                            <FaCalendarAlt/><span>Salary </span>
                        </NavLink>
                    </div>
                </div>

                <div>
                    <div className="p-4">                                             
                    <NavLink to="/employee-dashboard/settings" onClick={() => selectDashboard} 
                        className={({isActive})=>`${isActive ? "bg-gray-800":" "} flex items-center space-x-4 px-4 rounded border border-black hover:border-gray-300`} end>   
                        <FaCog/> <span>Settings </span>
                    </NavLink>
                    <NavLink to="/employee-dashboard/help"
                        className={({isActive})=>`${isActive ? "bg-gray-800":" "}  flex items-center space-x-4 px-4 rounded border border-black hover:border-gray-300`}>
                        <FaQuestion/> <span>Help</span>
                    </NavLink>
                    <NavLink onClick={() => setShowLogout(true)}
                        className="flex items-center space-x-4 px-4 rounded border border-black hover:border-gray-300">
                        <FaPowerOff/> <span>Log-out</span>
                    </NavLink>
                    <ConfirmModal
                        show={showLogout} message="Do you want to logout?"
                        onConfirm={logout} onCancel={() => setShowLogout(false)}
                    />
                    </div>
                </div>

            </div>
        </div>
    )
}
 
export default Sidebar