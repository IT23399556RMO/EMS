import React, { useEffect } from 'react' 
import { useAuth } from '../context/authContext' 
import { Outlet,useNavigate } from 'react-router-dom'
import Sidebar from '../components/dashboard-employee/Sidebar'
import Navbar from '../components/common/Navbar'

const EmployeeDashboard = () => {
    
    const { user, loading } = useAuth()
    const navigate = useNavigate()

    useEffect(() => {
        if (!loading && !user) {
            navigate('/login')
        }
    }, [user, loading, navigate]) 

    return (
        <div className='flex'>
           <Sidebar/>

           <div className='flex-1 bg-gray-100 h-full ml-48'>
                <Navbar/>
                <Outlet/>
            </div>
        </div>
    )
}

export default EmployeeDashboard