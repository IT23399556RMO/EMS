import React from "react";
import axios from "axios";
import { FaEye, FaTrashAlt, FaRegFileArchive, FaStamp, FaCheckCircle, FaPenFancy } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import ConfirmModal from "../components/common/ConfirmModal";

/**
 * Columns used by DataTable (matches your project's style)
 */
export const columns = [
  { name: "No.", selector: row => row.sno, sortable: true },
  { name: "Run name", selector: row => row.name, sortable: true },
  {
    name: "Month",
    selector: row => {
      if (!row.month) return "—";
      const d = new Date(row.month);
      return `${d.getFullYear()}-${d.toLocaleString("en-US", { month: "long" })}`;
    },
    sortable: true
  },
  {
    name: "Pay Date",
    selector: row => row.payDate ? new Date(row.payDate).toISOString().split("T")[0] : "—",
    sortable: true
  },
  { name: "Department", selector: row => row.department || "All", sortable: true },
  { name: "Employees", selector: row => row.employeeCount },
  { name: "Created at", selector: row => row.createdAt ? new Date(row.createdAt).toISOString().split("T")[0] : "—", sortable: true },
  {
    name: "Status",
    selector: row => row.status,
    cell: row => (
      <span className={`px-2 py-1 rounded text-xs text-white
        ${row.status === "draft" ? "bg-gray-500" :
          row.status === "finalized" ? "bg-blue-600" :
          row.status === "approved" ? "bg-orange-600" :
          "bg-green-600"}`}>
        {row.status}
      </span>
    )
  },
  { name: "Action", selector: row => row.action, width: '175px' }
];


export const fetchPayrollRuns = async (params = {}) => {
  try {
    const res = await axios.get("http://localhost:5000/api/payroll-run", {
      params,
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    });
    if (res.data && res.data.success) return res.data.runs || [];
    return [];
  } catch (err) {
    console.error("fetchPayrollRuns", err);
    return [];
  }
};

export const PayrollRunViewButton = ({ id }) => {
  const navigate = useNavigate();
  return (
    <div className="flex space-x-1">
      <div id="bt_section">
        <button id="bt_button" className="px-2 py-1 bg-white text-orange-600 border-2 border-orange-200 hover:border-pink-700"
          onClick={() => navigate(`/admin-dashboard/payrollrun/${id}`)}> <FaEye/> </button>
        <div id="bt_text" className="absolute my_font_family text-xs font-bold ml-8 px-1 border-2 border-black bg-white"><p>View</p></div>
      </div>
    </div>
  );
};

/*
  - row: the payroll run object
  - reload: function to reload list after action
 */
export const PayrollRunButtons = ({ row, reload }) => {
  const token = localStorage.getItem("token");
  const [confirmState, setConfirmState] = React.useState({ open: false, action: null });

  const callAction = async (action) => {
    if (!row || !row._id) return;
    try {
      const endpoint = `http://localhost:5000/api/payroll-run/${row._id}/${action}`;
      await axios.post(endpoint, {}, { headers: { Authorization: `Bearer ${token}` } });
      if (typeof reload === "function") reload();
    } catch (err) {
      alert(err.response?.data?.error || "Action failed");
    } finally {
      setConfirmState({ open: false, action: null });
    }
  };

  const handleDelete = async () => {
    if (!row || !row._id) return;
    try {
      await axios.delete(`http://localhost:5000/api/payroll-run/${row._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (typeof reload === "function") reload();
    } catch (err) {
      alert(err.response?.data?.error || "Delete failed");
    }
  };

  return (
    /* Payroll-run related operation buttons */
    <div className="flex space-x-1">
      {/* View button */}
        <PayrollRunViewButton id={row._id} />
      {/* Status buttons */}
        { row.status === "draft" && (
          <div id="bt_section">
              <button id="bt_button" className="px-2 py-1 bg-white text-blue-600 border-2 border-blue-200 hover:border-pink-700"
                onClick={() => setConfirmState({ open: true, action: "finalize" })}> <FaRegFileArchive/> </button>
              <div id="bt_text" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white"><p>Finalize</p></div>
          </div>
        )}
        { row.status === "finalized" && (
          <div id="bt_section">
              <button id="bt_button" className="px-2 py-1 bg-white text-yellow-600 border-2 border-yellow-200 hover:border-pink-700"
                onClick={() => setConfirmState({ open: true, action: "approve" })}> <FaStamp/> </button>
              <div id="bt_text" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white"><p>Approve</p></div>
          </div>
        )}
        { row.status === "approved" && (
          <div id="bt_section">
              <button id="bt_button" className="px-2 py-1 bg-white text-teal-600 border-2 border-teal-200 hover:border-pink-700"
                onClick={() => setConfirmState({ open: true, action: "paid" })}> <FaCheckCircle/> </button>
              <div id="bt_text" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white"><p>Mark paid</p></div>
          </div>
        )}
      {/* Delete only for draft (safety) */}
        {row.status === "draft" && (
          <div id="bt_section">
            <button  id="bt_button"  className="px-2 py-1 bg-white text-red-600 border-2 border-red-200 hover:border-pink-700"
                onClick={() => setConfirmState({ open: true, action: "delete" })}> <FaTrashAlt/>  </button>
            <div id="bt_text" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white"><p>Delete</p></div>
          </div>
        )}
        <ConfirmModal
          show={confirmState.open}
          message={
            confirmState.action === "delete"
              ? "Delete this payroll run? This cannot be undone."
              : confirmState.action === "finalize"
              ? "Finalize this payroll run (will create Salary records)?"
              : confirmState.action === "approve"
              ? "Approve this payroll run?"
              : confirmState.action === "paid"
              ? "Mark this payroll run as paid?"
              : "Confirm?"
          }
          onConfirm={() => {
            if (confirmState.action === "delete") handleDelete();
            else callAction(confirmState.action);
          }}
          onCancel={() => setConfirmState({ open: false, action: null })}
        />
    </div>
  );
};