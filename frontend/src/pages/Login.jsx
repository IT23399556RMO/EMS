import axios from "axios";
import React, { useState } from "react";
import { useAuth } from "../context/authContext";
import { useNavigate } from "react-router-dom";
import { toast } from 'react-toastify';
import { MESSAGES } from '../components/common/Messages';
import { FaUser, FaLock } from 'react-icons/fa'

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      });
      if (response.data.success) {
        // pass both user and token to context login
        login(response.data.user, response.data.token);
        // localStorage is already set by context, but to be safe:
        // localStorage.setItem("token", response.data.token);
        if (response.data.user.role === "admin") {
          toast.success(MESSAGES.LOGIN_SUCCESS);
          setTimeout(() => navigate('/admin-dashboard'), 900);
        } else {
          toast.success(MESSAGES.LOGIN_SUCCESS);
          setTimeout(() => navigate('/employee-dashboard'), 900);
        }
      }
    } catch (error) {
      if (error.response && !error.response.data.success) {
        setError(error.response.data.error);
      } else {
        setError("Server Error");
      }
    }
  };

  return (
        <div id="login_bg" className="flex flex-col items-center h-screen justify-center bg-gradient-to-b from-blue-900 from-50 to-gray-800 to-50% space-y-6">
          <h2 className="font-pacific text-3xl text-white my_font_family">Information Managment System</h2>
          <div className="border shadow p-6 space-y-6 bg-white rounded-lg">
            <label className="font-semibold">Welcome</label>

            <form onSubmit={handleSubmit}>
              {error && <p className="text-red-500 my_font_family">{error}</p>}

              <div className="space-y-6">
                <div className="flex items-center border border-black border-2 border-gray-500 rounded p-1">
                  <label htmlFor="email" className="bg-gray-900 text-white w-36 h-10 p-2 px-8 my_font_family">E-MAIL</label>
                  <input type="email" className="h-10 p-4 w-80" placeholder="Enter e-mail" onChange={(e) => setEmail(e.target.value)} required />
                  <div className="h-10 w-10 bg-blue-100 flex items-center justify-center bg-gray-900 text-white">
                    <FaUser/>
                  </div>
                </div>

                <div className="flex items-center border border-black border-2 border-gray-500 rounded p-1">
                  <label htmlFor="password" className="bg-gray-900 text-white w-36 h-10 p-2 px-8 my_font_family">PASSWORD</label>
                  <input type="password" className="h-10 p-4 w-80" placeholder="Enter password" onChange={(e) => setPassword(e.target.value)} required />
                  <div className="h-10 w-10 bg-blue-100 flex items-center justify-center bg-gray-900 text-white">
                    <FaLock/>
                  </div>                  
                </div>

                <div className="flex items-center justify-between my_font_family">
                  <label className="inline-flex items-center space-x-2">
                    <input type="checkbox" className="form-checkbox" />
                    <span className="text-gray-800 text-xs">Remember me</span>
                  </label>
                  <a href="#" className="text-gray-800 text-xs">Forgotton Password</a>
                </div>

                <div>
                  <button type="submit" className="px-4 py-1 border border-2 border-blue-200 rounded text-white text-xs bg-blue-600 hover:border-blue-400"> Login </button>
                </div>
              </div>
            </form>
            
          </div>
        </div>
  );
};

export default Login;