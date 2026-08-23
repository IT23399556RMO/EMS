import React, { useEffect } from 'react' 
import { useAuth } from '../context/authContext' 
import AdminSidebar from '../components/dashboard-admin/AdminSidebar'
import Navbar from '../components/common/Navbar'
import { Outlet } from 'react-router-dom'

const AdminDashboard = () => {
    const { user } = useAuth()

    return (
        <div>
           <AdminSidebar/>

           <div className='flex-1 bg-gray-100 ml-48 h-screen'>
                <Navbar/>
                <Outlet/>
            </div>
        </div>
    )
}

export default AdminDashboard