import React, { useEffect, useState } from "react";
import { Link } from 'react-router-dom';
import DataTable from 'react-data-table-component'
import { columns, DepartmentButtons } from '../../utils/DepartmentHelper';
import axios from "axios";
import { FaRegBuilding, FaSearch } from 'react-icons/fa'

const DepartmentList = () => {
    const [departments, setDepartments] = useState([]);
    const [depLoading, setDepLoading] = useState(false);
    const [filteredDepartments, setFilteredDepartments] = useState([]);

    const onDepartmentDelete = () => {
        fetchDepartments();
    }

    const fetchDepartments = async () => {
        setDepLoading(true);
        try {
            const response = await axios.get('http://localhost:5000/api/department', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
            });

            if (response.data.success) {
                let sno = 1;
                const data = response.data.departments.map((dep) => ({
                    _id: dep._id,
                    sno: sno++,
                    dep_name: dep.dep_name,
                    description: dep.description,
                    manager: dep.manager,
                    dep_emps: dep.dep_emps || 0,
                    action: <DepartmentButtons Id={dep._id} onDepartmentDelete={onDepartmentDelete} />,
                }));
                setDepartments(data);
                setFilteredDepartments(data);
            }
        } catch (error) {
            if (error.response && !error.response.data.success) {
                alert(error.response.data.error);
            } else {
                alert("Server error while fetching departments");
            }
        } finally {
            setDepLoading(false);
        }
    };

    useEffect(() => {
        fetchDepartments();
    }, []);

    const filterDepartments = (e) => {
        const records = departments.filter((dep) =>
            dep.dep_name.toLowerCase().includes(e.target.value.toLowerCase())
        );
        setFilteredDepartments(records);
    }

    return (
        <div>
            {/* Headbar section */}
            <div className="flex relative justify-between items-center bg-gray-800 h-14 -mt-14 px-6 my_font_family">
                <h3 className="text-white bg-gray-800  w-full">Manage Departments Information</h3>
                <div className="items-center flex space-x-6">
                    <div id="bt_section" className='relative'>
                        <Link to="/admin-dashboard/department-add" className="p-1 bg-black border-2 border-white rounded-full float-right text-blue-400 hover:text-teal-300">
                            <FaRegBuilding/>
                        </Link>
                        <p id="bt_text_main" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white z-50">Add new department</p>
                    </div>
                    <div className='bg-black relative flex items-center rounded-lg px-2 space-x-1'>
                        <FaSearch className="text-white"/>
                        <input type="text" placeholder="Search - Department name"
                            className="my-1 px-2 border rounded-r w-80" onChange={filterDepartments} />
                    </div>
                </div>
            </div>
            {/* DataTable section */}
            <div className="p-6">
                <DataTable columns={columns} data={filteredDepartments} progressPending={depLoading}
                    pagination highlightOnHover pointerOnHover striped />
            </div>
        </div>
    );
};

export default DepartmentList;