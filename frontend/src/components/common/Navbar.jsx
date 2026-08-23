import React from 'react'
import { useAuth } from '../../context/authContext'
import { FaUser, FaPowerOff } from 'react-icons/fa'
import ConfirmModal from "./ConfirmModal.jsx";
import { useState } from "react";

const Navbar = () => {
    const {user, logout}=useAuth()
    const [showLogout, setShowLogout] = useState(false);

    return ( 
        <div className='flex justify-between items-center bg-gray-800 h-14 px-6 my_font_family'>
            <div className='flex items-center text-white space-x-2'>
                <FaUser/>
                <h3 className="text-white">Welcome {user.name}</h3>
            </div>
            <div>
                <div id='bt_section' className='relative'>
                    <button className="p-1 bg-black text-red-500 border-2 rounded-full" onClick={() => setShowLogout(true)}> <FaPowerOff/> </button>
                    <div id="bt_text_main" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white z-50"><p>Log-out</p></div>
                    <ConfirmModal
                        show={showLogout} message="Do you want to logout?"
                        onConfirm={logout} onCancel={() => setShowLogout(false)}
                    />
                </div>
            </div>
        </div>
    )
}

export default Navbar

