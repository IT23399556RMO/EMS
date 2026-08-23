import React, { useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import axios from "axios";
import { useAuth } from "../../context/authContext";
import { FaSearch, FaRegMoneyBillAlt, FaMoneyBillWave } from "react-icons/fa";
import { Link } from 'react-router-dom'  
import { columns } from "../../utils/SalaryHelper";

const ListAdminView = () => {
  const { user } = useAuth();
  const [salaries, setSalaries] = useState([]);
  const [filteredSalaries, setFilteredSalaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    fetchAllSalaries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchAllSalaries = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/api/salary/all", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      if (res.data.success) {
        const list = res.data.salary || [];
        setSalaries(list);
        setFilteredSalaries(list);
      } else {
        setSalaries([]);
        setFilteredSalaries([]);
      }
    } catch (err) {
      console.error("fetchAllSalaries error:", err);
      alert(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  // helper to get employeeId string from record (works for populated or raw)
  const getEmployeeIdString = (salary) => {
    if (!salary || !salary.employeeId) return "";
    const e = salary.employeeId;
    if (typeof e === "string" || typeof e === "number") return String(e);
    if (e.employeeId) return String(e.employeeId);
    return String(e._id || "");
  };

  // filter by employeeId or month (YYYY-MM, month names etc.)
  const filterSalaries = (e) => {
    const qv = (e.target?.value ?? "").trim().toLowerCase();
    setQ(qv);
    if (!qv) {
      setFilteredSalaries(salaries);
      return;
    }

    const filtered = salaries.filter((s) => {
      // employee id match
      const empId = getEmployeeIdString(s).toLowerCase();
      if (empId.includes(qv)) return true;

      // month match
      const dateSource = s.month || s.payDate;
      if (!dateSource) return false;
      const d = new Date(dateSource);
      if (isNaN(d)) return false;

      const year = d.getFullYear();
      const monthNum = String(d.getMonth() + 1).padStart(2, "0"); // "07"
      const monthName = d.toLocaleString("en-US", { month: "long" }).toLowerCase(); // "july"
      const monthShort = d.toLocaleString("en-US", { month: "short" }).toLowerCase(); // "jul"

      const variants = [
        `${year}-${monthNum}`, // "2025-07"
        `${year}-${monthName}`, // "2025-july"
        `${monthName} ${year}`, // "july 2025"
        monthName, // "july"
        monthShort, // "jul"
      ];
      return variants.some((v) => v.includes(qv));
    });
    setFilteredSalaries(filtered);
  };

  const tableData = filteredSalaries.map((item, index) => ({
    ...item,
    sno: index + 1,
    employeeName: item.employeeId?.userId?.name || "",
  }));

  return (
    <div>
      {/* Headbar section */}
      <div className="flex justify-between items-center bg-gray-800 h-14 -mt-14 px-6 my_font_family">
          <h3 className="text-white bg-gray-800  w-full">Manage Employees' Salary Information</h3>
          <div className="items-center flex space-x-6">
              <div id="bt_section" className='relative'>
                  <Link to="/admin-dashboard/salary/add" className="p-1 bg-black border-2 border-white rounded-full block float-right text-blue-400 hover:text-teal-300">
                      <FaRegMoneyBillAlt/>
                  </Link>
                  <div id="bt_text_main" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white z-50"><p>Add new salary record</p></div>
              </div>
              <div id="bt_section" className='relative'>
                  <Link to="/admin-dashboard/salary/bulk-add" className="p-1 bg-black border-2 border-white rounded-full block float-right text-blue-400 hover:text-teal-300">
                      <FaMoneyBillWave/>
                  </Link>
                  <div id="bt_text_main" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white z-50"><p>Salary bulk-add</p></div>
              </div>
              <div id="bt_section" className='relative'>
                  <Link to="/admin-dashboard/payrollrun-add" className="p-1 bg-black border-2 border-white rounded-full block float-right text-blue-400 hover:text-teal-300">
                      <FaMoneyBillWave/>
                  </Link>
                  <div id="bt_text_main" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white z-50"><p>Add new pay-roll</p></div>
              </div>
              <div className='bg-black relative flex items-center rounded-lg px-2 space-x-1'>
                  <FaSearch className="text-white"/>
                  <input type="text" placeholder="Search by EmpId or Month"
                      className="my-1 px-2 border rounded-r w-80" value={q} onChange={filterSalaries} />
              </div>
          </div>
        </div>
        {/* DataTable section */}
        <div className="p-6">
        {loading ? ( <div>Loading ...</div>) : (
            <DataTable columns={columns} data={tableData} pagination
              highlightOnHover pointerOnHover striped defaultSortField="sno"/>
        )}
        </div>
    </div>
  );
};

export default ListAdminView;