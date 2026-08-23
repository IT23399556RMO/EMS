import axios from 'axios'
import React , {createContext, useEffect, useContext, useState} from 'react'

const userContext=createContext()

const AuthProvider = ( {children} ) => {
    const[user,setUser] = useState(null)
    const[loading,setLoading]=useState(true)

    // keep axios default Authorization header in sync with localStorage token
    const setAxiosToken = (token) => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
        } else {
            delete axios.defaults.headers.common['Authorization']
        }
    }

    useEffect(() => {
        const verifyUser = async() => {
            try {
                const token = localStorage.getItem('token')
                if (token) {
                    setAxiosToken(token) // set header for all requests
                    // call verify endpoint
                    const response = await axios.get('http://localhost:5000/api/auth/verify')
                    if (response.data && response.data.success) {
                        setUser(response.data.user)
                    } else {
                        // if verify returned non-success, clear user/token
                        setUser(null)
                        localStorage.removeItem('token')
                        setAxiosToken(null)
                    }
                } else {
                    setUser(null)
                }
            } catch (error) {
                // any error during verify => treat as not authenticated
                setUser(null)
                localStorage.removeItem('token')
                setAxiosToken(null)
            } finally {
                setLoading(false)
            }
        }
        verifyUser()
    },[])

    const login = (userData, token) => {
        setUser(userData);
        if (token) {
            localStorage.setItem('token', token);
            setAxiosToken(token)
        }
    }

    const logout = () => {
        setUser(null);
        localStorage.removeItem("token");
        setAxiosToken(null)
    }

    return (
        <userContext.Provider value={{user,login, logout,loading}}>
            {children}          
        </userContext.Provider>
    )
}

export const useAuth = () => useContext(userContext)
export default AuthProvider