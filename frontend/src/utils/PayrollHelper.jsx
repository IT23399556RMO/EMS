import React from "react";
import { FaAngleDoubleUp, FaAudioDescription, FaBookDead, FaBootstrap, FaCcPaypal, FaCheckCircle, FaEye, FaHourglassHalf, FaPage4, FaPager, FaPaperPlane, FaPaperclip, FaPaypal, FaRegFileArchive, FaRegFilePowerpoint, FaRegHandPaper, FaSearchPlus, FaStamp } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import axios from "axios"

export const columns = [
  { name: "No.", selector: row => row.sno, sortable: true },
  { name: "Name", selector: row => row.name, sortable: true },
  {
    name: "Month",
    selector: row => {
      const d = new Date(row.month);
      return `${d.getFullYear()}-${d.toLocaleString("en-US", { month: "long" })}`;
    },
    sortable: true
  },
  { name: "Pay date", selector: row => new Date(row.payDate).toISOString().split("T")[0], sortable: true },
  { name: "Department", selector: row => row.department || "All", sortable: true },
  { name: "Employees", selector: row => row.employeeCount },
  { name: "Created at", selector: row => new Date(row.createdAt).toISOString().split("T")[0], sortable: true },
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
  { name: "Action", selector: row => row.action, center: "true" }
];

export const PayrollRunButtons = ({ id, row, reload }) => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token")

  const changeStatus = async (action) => {
    try{
      await axios.post(`http://localhost:5000/api/payroll-run/${row._id}/${action}`, {},
      { headers: {Authorization: `Bearer ${(token)}`}}
      )
      reload()
    }
    catch(err){
      alert(err.response?.data?.error || "Status update failed")
    }
  }

  return(
   /* Pay-roll related operation buttons */
    <div className="flex space-x-1">
      <div id="bt_section">
          <button id="bt_button" className="px-2 py-1 bg-white text-orange-600 border-2 border-orange-200 hover:border-pink-700"
            /* onClick={() => navigate(`/admin-dashboard/payroll-run/${id}`)} */    > <FaEye/> </button>
          <div id="bt_text" className="absolute my_font_family text-xs font-bold ml-8 px-1 border-2 border-black bg-white"><p>View</p></div>
      </div>
      { row.status === "draft" && (
        <div id="bt_section">
            <button id="bt_button" className="px-2 py-1 bg-white text-blue-600 border-2 border-blue-200 hover:border-pink-700"
              onClick={() => changeStatus("finalize")}> <FaRegFileArchive/> </button>
            <div id="bt_text" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white"><p>Finalize</p></div>
        </div>
      )}
      { row.status === "finalized" && (
        <div id="bt_section">
            <button id="bt_button" className="px-2 py-1 bg-white text-yellow-600 border-2 border-yellow-200 hover:border-pink-700"
              onClick={() => changeStatus("approve")}> <FaStamp/> </button>
            <div id="bt_text" className="absolute my_font_family text-xs font-bol px-1 border-2 border-black bg-white"><p>Approve</p></div>
        </div>
      )}
      { row.status === "approved" && (
        <div id="bt_section">
            <button id="bt_button" className="px-2 py-1 bg-white text-teal-600 border-2 border-teal-200 hover:border-pink-700"
              onClick={() => changeStatus("paid")}> <FaCheckCircle/> </button>
            <div id="bt_text" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white"><p>Paid</p></div>
        </div>
      )}
    </div>
  )
}
