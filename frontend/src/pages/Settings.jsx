import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/authContext';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';

const Setting = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  const [setting, setSetting] = useState({
    userId: '',
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      setSetting((s) => ({ ...s, userId: user._id }));
    }
  }, [loading, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSetting((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (setting.newPassword !== setting.confirmPassword) {
      setError('New password and confirm password does not match.');
      return;
    }
    if (setting.oldPassword === setting.newPassword) {
      setError('Old password and new password are same');
      return;
    }
    if (!setting.oldPassword || !setting.newPassword) {
      setError('Please fill all password fields');
      return;
    }

    setSubmitting(true);
    try {
      const body = {
        oldPassword: setting.oldPassword,
        newPassword: setting.newPassword,
      };

      const response = await axios.put(
        'http://localhost:5000/api/settings/change-password',
        body,
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );

      if (response.data && response.data.success) {
        setSuccess('Password changed successfully');
        setTimeout(() => navigate(user.role === 'admin' ? '/admin-dashboard' : '/employee-dashboard'), 900);
      } else {
        setError(response.data.error || 'Failed to change password');
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Server error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (

    <div>
        {/* Headbar section */}
        <div className="flex relative justify-between items-center bg-gray-800 h-14 -mt-14 px-6 my_font_family">
            <h3 className="text-white">Settings</h3>
        </div>
        
        {/* Form section */}
        <form onSubmit={handleSubmit} className='max-w-xl p-6 m-6 mx-auto space-y-4 bg-white rounded-md shadow-md'>
          <h3 className="my_font_family font-bold">Change password</h3>
          {error && <div className="flex items-center space-x-2 text-red-500 text-sm font-semibold"><FaTimesCircle/><p>{error}</p></div>}
          {success && <div className="flex items-center space-x-2 text-green-500 text-sm font-semibold"><FaCheckCircle/><p>{success}</p></div>}
          <div>
            <label className="text-sm font-medium text-gray-700">Old Password</label>
            <input type="password" name="oldPassword"  value={setting.oldPassword} onChange={handleChange} disabled={submitting}
              placeholder="Current password" className="mt-1 w-full p-2 border border-gray-300 rounded-md" required/>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">New Password</label>
            <input  type="password" name="newPassword" value={setting.newPassword} onChange={handleChange} disabled={submitting}
              placeholder="New password" className="mt-1 w-full p-2 border border-gray-300 rounded-md"required/>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Confirm Password</label>
            <input type="password" name="confirmPassword" value={setting.confirmPassword} onChange={handleChange} disabled={submitting}
              placeholder="Confirm new password" className="mt-1 w-full p-2 border border-gray-300 rounded-md" required/>
          </div>
          <div className='flex space-x-6'>
            <button type="submit" className="px-4 py-1 border border-2 border-blue-200 rounded text-white text-xs bg-blue-600 hover:border-blue-400"
              disabled={submitting}> {submitting ? 'Changing...' : 'Change Password'} 
            </button>
            <button onClick={() => navigate(-1)} className="px-4 py-1 border border-2 border-gray-200 rounded text-xs hover:border-gray-300">
                Cancel
            </button>
          </div>
        </form>
    </div>
  );
};

export default Setting;