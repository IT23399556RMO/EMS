import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const ViewEmployee = () => {
    const { id } = useParams();
    const [employee, setEmployee] = useState(null);

    useEffect(() => {
        const fetchEmployee = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/employee/${id}`, {
                    headers: { "Authorization": `Bearer ${localStorage.getItem('token')}` },
                });
                if (response.data.success) {
                    setEmployee(response.data.employee);
                }
            } catch (error) {
                if (error.response && !error.response.data.success) {
                    alert(error.response.data.error);
                }
            }
        };
        fetchEmployee();
    }, [id]);

    return (
        <>
            {employee ? (
            <div>
                {/* Headbar section */}
                <div className="flex relative justify-between items-center bg-gray-800 h-14 -mt-14 px-6 my_font_family">
                    <div className="flex items-center w-full bg-gray-800 space-x-3">
                        <h3 className="text-white">View Employee Information</h3>
                    </div>
                </div>
                {/* View section */}
                <div className="max-w-4xl bg-white p-6 m-6 mx-auto rounded-md shadow-md">
                    <h2 className="text-xl font-bold mb-8 text-center">Employee Details</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="flex justify-center mb-5">
                            <img
                                src={`http://localhost:5000/uploads/${employee.userId.profileImage}`}
                                className="rounded-full border w-72"
                                alt="Profile"
                            />
                        </div>
                        <div>
                            <div className="flex space-x-3 mb-5">
                                <p className="text-lg font-bold">Name:</p>
                                <p className="font-medium">{employee.userId.name}</p>
                            </div>
                            <div className="flex space-x-3 mb-5">
                                <p className="text-lg font-bold">Employee ID:</p>
                                <p className="font-medium">{employee.employeeId}</p>
                            </div>
                            <div className="flex space-x-3 mb-5">
                                <p className="text-lg font-bold">Date of Birth:</p>
                                <p className="font-medium">{new Date(employee.dob).toLocaleDateString()}</p>
                            </div>
                            <div className="flex space-x-3 mb-5">
                                <p className="text-lg font-bold">Gender:</p>
                                <p className="font-medium">{employee.gender}</p>
                            </div>
                            <div className="flex space-x-3 mb-5">
                                <p className="text-lg font-bold">Department:</p>
                                <p className="font-medium">{employee.department.dep_name}</p>
                            </div>
                            <div className="flex space-x-3 mb-5">
                                <p className="text-lg font-bold">Marital Status:</p>
                                <p className="font-medium">{employee.maritalStatus}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            ) : (
                <div>Loading .....</div>
            )}
        </>
    );
};

export default ViewEmployee;