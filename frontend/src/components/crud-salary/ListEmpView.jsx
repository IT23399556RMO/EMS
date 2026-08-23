import React, { useEffect, useState } from "react";
import { Link, UNSAFE_NavigationContext, useParams } from "react-router-dom";
import { columnsEmpView } from '../../utils/SalaryHelper';
import DataTable from 'react-data-table-component';
import axios from "axios";
import { useAuth } from "../../context/authContext";
import { FaSearch } from 'react-icons/fa'

const ListEmpView = () => {

  const { user } = useAuth();
  const [salaries, setSalaries] = useState([]);
  const [filteredSalaries, setFilteredSalaries] = useState([]);
  const [empName, setEmpName] = useState("");
  const [empImage, setEmpImage] = useState("");
  const { id } = useParams();
  let sno = 1;

  const tableData = filteredSalaries.map((item, index) => ({
    ...item,
    sno: index+1,
    employeeName: item.employeeId?.userId?.name || "",
  }))

  const fetchSalaries = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/salary/${id}/${user.role}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (response.data.success) {
        const list = response.data.salary || [];
        setSalaries(list);
        setFilteredSalaries(list);
      
        if (list.length > 0) {
          const emp = list[0].employeeId; // populated data
          const user = emp.userId
          setEmpName(user?.name || "");
          setEmpImage(user?.profileImage || "");
        }
      }
    } catch (error) {
      alert(error.response?.data?.error || error.message);
    }
  };

  useEffect(() => {
    fetchSalaries();
  }, []);

  const getEmployeeIdString = (salary) => {
    // handle both populated { employeeId: { employeeId: 'EMP001' } } or plain
    if (!salary || !salary.employeeId) return "";
    const e = salary.employeeId;
    if (typeof e === "string" || typeof e === "number") return String(e);
    if (e.employeeId) return String(e.employeeId);
    return String(e._id || "");
  };

  const filterSalaries = (e) => {
    const q = (e.target.value || "").trim().toLowerCase();
    if (!q) {
      setFilteredSalaries(salaries);
      return;
    }
    const filtered = salaries.filter((s) => {
      // 1) employee id match
      const empId = getEmployeeIdString(s).toLowerCase();
      if (empId.includes(q)) return true;
      // 2) month match (try a few helpful formats)
      const dateSource = s.month || s.payDate;
      if (!dateSource) return false;
      const d = new Date(dateSource);
      if (isNaN(d)) return false;
  
      const year = d.getFullYear();
      const monthNum = String(d.getMonth() + 1).padStart(2, "0"); // "07"
      const monthName = d.toLocaleString("en-US", { month: "long" }).toLowerCase(); // "july"
      const monthShort = d.toLocaleString("en-US", { month: "short" }).toLowerCase(); // "jul"
  
      const variants = [
        `${year}-${monthNum}`,         // "2025-07"
        `${year}-${monthName}`,       // "2025-july"
        `${monthName} ${year}`,       // "july 2025"
        monthName,                    // "july"
        monthShort                    // "jul"
      ];
      return variants.some(v => v.includes(q));
    });
    setFilteredSalaries(filtered);
  };

  return (
    <>
      {filteredSalaries === null ? (
        <div>Loading ....</div>
      ) : (
        <div>
          {/* Headbar section */}
          <div className="flex relative justify-between items-center bg-gray-800 h-14 -mt-14 px-6 my_font_family">
            <div className="flex items-center">
              <h3 className="text-white">View Past Salary Information </h3>
              {user?.role === "admin" && (
                <>
                  <h3 className="text-white"> :</h3>
                  {empImage && (
                    <img src={`http://localhost:5000/uploads/${empImage}`} alt="Profile"
                    className="w-10 h-10 mx-2 border rounded-full"/>
                  )}
                  <h3 className="text-white">{empName}</h3>
                </>
              )}
            </div>            
            <div className="items-center flex">
            <div className='bg-black relative flex items-center rounded-lg px-2 space-x-1'>
                <FaSearch className="text-white"/>
                <input type="text" placeholder="Search - Month"
                  className="my-1 px-2 border rounded-r w-80" onChange={filterSalaries} />
              </div>
            </div>                                            
          </div>
          {/* DataTable section */}
          <div className="p-6">
              <DataTable columns={columnsEmpView} data={tableData} pagination highlightOnHover pointerOnHover striped />
          </div>
        </div>
      )}
    </>
  ); 
};

export default ListEmpView;