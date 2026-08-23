import React, { useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import axios from "axios";
import { Link } from 'react-router-dom'
import { FaSearch, FaRegMoneyBillAlt } from "react-icons/fa";
import { columns, PayrollRunButtons } from "../../utils/PayrollRunHelper";

export default function PayrollRunList() {
  const [runs, setRuns] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRuns();
  }, []);

  const fetchRuns = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        "http://localhost:5000/api/payroll-run",
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      if (res.data.success) {
        const list = res.data.runs.map((r, i) => ({
          ...r,
          sno: i + 1,
          name: r.name,
          department: r.department?.dep_name,
          createdAt: r.createdAt,
          employeeCount: r.items?.length || 0,
          action: <PayrollRunButtons id={r._id} row={r} reload={fetchRuns}/>,
        }));
        setRuns(list);
        setFiltered(list);
      }
    } catch (e) {
      alert("Failed to load payroll runs");
    }
    setLoading(false);
  };

  /* 🔍 FILTER — SAME STYLE AS SALARY LIST */
  const filterRuns = (e) => {
    const v = e.target.value.toLowerCase();
    setQ(v);

    if (!v) {
      setFiltered(runs);
      return;
    }

    const result = runs.filter(r =>
      r.name?.toLowerCase().includes(v) ||
      r.status?.toLowerCase().includes(v) ||
      r.department?.toLowerCase().includes(v)
    );

    setFiltered(result);
  };

  return (
    <div>
      {/* Headbar section */}
      <div className="flex relative justify-between items-center bg-gray-800 h-14 -mt-14 px-6 my_font_family">
        <h3 className="text-white">Manage Payroll Runs Information</h3>
        <div className="items-center flex space-x-6">
          <div id="bt_section" className='relative'>
              <Link to="/admin-dashboard/payrollrun-add" className="p-1 bg-black border-2 border-white rounded-full block float-right text-blue-400 hover:text-teal-300">
                <FaRegMoneyBillAlt/>
              </Link>
              <p id="bt_text_main" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white z-50">Add new pay-roll</p>
          </div>
          <div className="bg-black relative flex items-center rounded-lg px-2 space-x-1">
            <FaSearch className="text-white" />
            <input value={q} placeholder="Search - Name | Status | Department"
              className="my-1 px-2 border rounded-r w-80" onChange={filterRuns}/>
          </div>
        </div>
      </div>

      {/* DataTable section */}
      <div className="p-6">
        {loading ? (
          <div>Loading...</div>
        ) : (
          <DataTable columns={columns} data={filtered}
            pagination highlightOnHover pointerOnHover striped/>
        )}
      </div>
    </div>
  );
}