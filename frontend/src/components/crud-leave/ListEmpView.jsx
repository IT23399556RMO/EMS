import React, { useEffect, useState, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import axios from 'axios';
import { useAuth } from '../../context/authContext';
import DataTable from "react-data-table-component";
import Select, { components } from 'react-select';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimesCircle,FaCheckCircle,FaHourglassHalf,FaSearch, FaCalendarPlus, FaBuilding, FaTags, FaFilter } from 'react-icons/fa'
import { columnsEmpView, columnsAdmView, EmpLeaveButtons, AdminLeaveButtons } from '../../utils/LeaveHelper';

/* --- custom select option + chip label with icons --- */
const Option = (props) => (
  <components.Option {...props}>
    <span className="mr-1">{props.data.icon}</span>
    {props.label}
  </components.Option>
);
const MultiValueLabel = (props) => (
  <components.MultiValueLabel {...props}>
    <span className="mr-1">{props.data.icon}</span>
    {props.children}
  </components.MultiValueLabel>
);

/* --- custom react-select styles (unchanged) --- */
const selectStyles = {
  control: (base) => ({ ...base, backgroundColor: '#000', borderColor: '#333', borderRadius: 8, minHeight: 38 }),
  menu: (base) => ({ ...base, backgroundColor: '#111' }),
  option: (base, state) => ({ ...base, backgroundColor: state.isFocused ? '#1f2937' : '#111', color: '#fff', cursor: 'pointer' }),
  multiValue: (base) => ({ ...base, backgroundColor: '#1f2937', borderRadius: 999 }),
  multiValueLabel: (base) => ({ ...base, color: '#fff', fontSize: 12 }),
  placeholder: (base) => ({ ...base, color: 'rgb(209 213 219)' }),
  singleValue: (base) => ({ ...base, color: '#fff' }),
  input: (base) => ({ ...base, color: 'rgb(209 213 219)' }),
};

const List = () => {
    const [employeeInfo, setEmployeeInfo] = useState(null);

    const [leaves, setLeaves] = useState([]);
    const [filteredLeaves, setFilteredLeaves] = useState([]);
    const [leavesLoading, setLeavesLoading] = useState(false);

    const [searchName, setSearchName] = useState('');
    const [departments, setDepartments] = useState([]); // react-select option objects (kept for parity)
    const [leaveTypes, setLeaveTypes] = useState([]);
    const [statuses, setStatuses] = useState([]);
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');

    const [showFilters, setShowFilters] = useState(false);

    const { id } = useParams();
    const { user } = useAuth();

    const fetchLeaves = async () => {
        setLeavesLoading(true);
        try {
            const response = await axios.get(
                `http://localhost:5000/api/leave/${id}/${user.role}`,
                { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
            );

            if (response.data.success) {
                setEmployeeInfo(response.data.employee)

                let sno = 1;
                const list = response.data.leaves.map((l) => ({
                    _id: l._id,
                    sno: sno++,
                    leaveType: l.leaveType,
                    reason: l.reason,
                    startDate: new Date(l.startDate).toISOString().slice(0,10),
                    endDate: new Date(l.endDate).toISOString().slice(0,10),
                    days: l.days,
                    status: l.status,
                    // keep department/name fields so Admin-like filtering works even if not displayed in columns
                    department: l.employeeId?.department?.dep_name || '',
                    action: <EmpLeaveButtons Id={l._id} onLeaveDelete={fetchLeaves}/> ,
                    action2: <AdminLeaveButtons Id={l._id} />,
                }));
                setLeaves(list);
                setFilteredLeaves(list); // keep a copy for filtering
            }
        } catch (error) {
            console.error("Fetch leaves error:", error);
            alert(error.response?.data?.error || error.message);
        } finally {
            setLeavesLoading(false);
        }
    };

    useEffect(() => {
        if (user && id) fetchLeaves();
    }, [user, id]);

    const departmentOptions = useMemo(() =>
      [...new Set(leaves.map(l => l.department).filter(Boolean))].map(d => ({ value: d, label: d, icon: <FaBuilding /> })), [leaves]);

    const leaveTypeOptions = useMemo(() =>
      [...new Set(leaves.map(l => l.leaveType).filter(Boolean))].map(t => ({ value: t, label: t, icon: <FaTags /> })), [leaves]);

    const statusOptions = [
      { value: 'Pending', label: 'Pending', icon: <FaHourglassHalf/> },
      { value: 'Approved', label: 'Approved', icon: <FaCheckCircle/> },
      { value: 'Rejected', label: 'Rejected', icon: <FaTimesCircle/> },
    ];

    useEffect(() => {
        let data = [...leaves];

        if (searchName) {
            const q = searchName.toLowerCase();
            data = data.filter(l =>
                (l.leaveType && l.leaveType.toLowerCase().includes(q)) ||
                (l.reason && l.reason.toLowerCase().includes(q)) ||
                (l.status && l.status.toLowerCase().includes(q)) ||
                (l.startDate && l.startDate.toLowerCase().includes(q)) ||
                (l.endDate && l.endDate.toLowerCase().includes(q)) ||
                (l.name && l.name.toLowerCase().includes(q)) ||
                String(l.sno).includes(q)
            );
        }

        if (departments.length) {
          const vals = departments.map(d => d.value);
          data = data.filter(l => vals.includes(l.department));
        }

        if (leaveTypes.length) {
          const vals = leaveTypes.map(t => t.value);
          data = data.filter(l => vals.includes(l.leaveType));
        }

        if (statuses.length) {
          const vals = statuses.map(s => s.value);
          data = data.filter(l => vals.includes(l.status));
        }

        if (dateFrom) data = data.filter(l => new Date(l.startDate) >= new Date(dateFrom));
        if (dateTo) data = data.filter(l => new Date(l.endDate) <= new Date(dateTo));

        setFilteredLeaves(data);
    }, [searchName, departments, leaveTypes, statuses, dateFrom, dateTo, leaves]);

    const clearAll = () => {
        setDepartments([]);
        setLeaveTypes([]);
        setStatuses([]);
        setDateFrom('');
        setDateTo('');
        setSearchName('');
        setFilteredLeaves(leaves);
    };

    // active filter count for badge display (keeps filters while hidden)
    const activeFilterCount =
      (departments?.length || 0) +
      (leaveTypes?.length || 0) +
      (statuses?.length || 0) +
      (dateFrom ? 1 : 0) +
      (dateTo ? 1 : 0) +
      (searchName ? 1 : 0);

    return (
          <div>
            {/* Headbar selection */}
            <div className="flex relative justify-between items-center bg-gray-800 h-14 -mt-14 px-6 my_font_family">
                <div className="flex items-center">
                  <h3 className="text-white">Manage Employee's Leave Information</h3>
                  { employeeInfo?.profileImage && (
                      <>
                        <h3 className="text-white">:</h3>
                        <img src={`http://localhost:5000/uploads/${employeeInfo.profileImage}`} className="w-10 h-10 mx-2 border rounded-full"/>
                        <h3 className="text-white">{employeeInfo && employeeInfo.name }</h3>
                      </>
                  )}
                </div>

                <div className="items-center flex space-x-6">
                    {user?.role === "employee" && (
                        <div id="bt_section" className='relative'>
                            <button className="p-1 bg-black border-2 border-white rounded-full block float-right text-blue-400 hover:text-teal-300">
                              <Link to="/employee-dashboard/leave-add"><FaCalendarPlus/></Link> </button>
                            <p id="bt_text_main" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white z-50">Add new leave</p>
                        </div>
                    )}
                    {activeFilterCount > 0 && (
                      <div className="flex items-center border p-1 bg-black space-x-2">
                        <p className='text-sm text-white'>Active filters : </p>
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-red-600 text-white text-xs">
                          {activeFilterCount}  {/* circular badge */}
                        </span>
                      </div>
                    )}
                    <div id="bt_section" className='relative'>
                        <button className="p-1 bg-black border-2 border-white rounded-full block float-right text-teal-400 hover:text-red-300"
                          onClick={() => setShowFilters(true)}>
                            <FaFilter/>
                        </button>
                        <p id="bt_text_main" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white z-50">Apply filters</p>
                    </div>
                    <div className='bg-black relative flex items-center rounded-lg px-2 space-x-1'>
                        <FaSearch className="text-white"/>
                        <input type="text" placeholder="Search leave"
                            className="my-1 px-2 border rounded-r w-80" onChange={e => setSearchName(e.target.value)} />
                    </div>
                </div>
            </div>

            <AnimatePresence>
              {showFilters && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <div>
                    <div id="bt_section" className='absolute bg-red-500 right-0'>
                      {/* Close hides the UI only, does NOT clear filters */}
                      <button id="" className="bg-black text-white font-bold px-2.5 block hover:bg-red-500" onClick={() => setShowFilters(false)}>X</button>
                      <p id="bt_text_main" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white z-50">Close filter section</p>
                    </div>
                      {/* Filters selection section */}
                    <div className='flex px-6 space-x-2 bg-gray-400'>
                      <div className="grid grid-cols-3 gap-x-20 py-2">
                        <Select isMulti options={leaveTypeOptions} value={leaveTypes} onChange={setLeaveTypes}
                          placeholder="Leave Types" styles={selectStyles} components={{ Option, MultiValueLabel }} />
                        <Select isMulti options={statusOptions} value={statuses} onChange={setStatuses}
                          placeholder="Status" styles={selectStyles} components={{ Option, MultiValueLabel }} />
                        <div className="flex justify-between items-center bg-black rounded p-1 mr-2">
                          <div className='rounded p-1'>
                            <span className='text-gray-300'>From : </span>
                            <input type="date" className='pl-1 w-32' value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
                          </div>
                          <div className='rounded p-1'>
                            <span className='text-gray-300'>To : </span>
                            <input type="date" className='pl-1 w-32' value={dateTo} onChange={e => setDateTo(e.target.value)} />
                          </div>
                        </div>
                      </div>
                    </div>
                    {/* Animated chips - selected filters displaying section */}
                    <div className='bg-gray-800 px-6'>
                      <AnimatePresence>
                        {(departments.length || leaveTypes.length || statuses.length || dateFrom || dateTo || searchName) && (
                          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="gap-2 flex">
                            {departments.map(d => (
                              <motion.span key={d.value} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} 
                                className="flex items-center bg-blue-200 hover:bg-blue-300 px-2 py-1 my-1 rounded">
                                <span className="mr-2">{d.label}</span>
                                <button className="ml-1 text-red-600 hover:font-bold" onClick={() => {
                                  const next = departments.filter(x => x.value !== d.value);
                                  setDepartments(next);
                                }}>✕</button>
                              </motion.span>
                            ))}
                            {leaveTypes.map(t => (
                              <motion.span key={t.value} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                                className="flex items-center bg-gray-200 hover:bg-gray-300 px-2 py-1 my-1 rounded">
                                <span className="mr-2">{t.label}</span>
                                <button className="ml-1 text-red-600 hover:font-bold" onClick={() => {
                                  const next = leaveTypes.filter(x => x.value !== t.value);
                                  setLeaveTypes(next);
                                }}>✕</button>
                              </motion.span>
                            ))}
                            {statuses.map(s => (
                              <motion.span key={s.value} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                                className="flex items-center bg-blue-100 hover:bg-blue-200 text-blue-800 px-2 py-1 my-1 rounded">
                                <span className="mr-2">{s.label}</span>
                                <button className="ml-1 text-red-600 hover:font-bold" onClick={() => {
                                  const next = statuses.filter(x => x.value !== s.value);
                                  setStatuses(next);
                                }}>✕</button>
                              </motion.span>
                            ))}
                            {(dateFrom || dateTo) && (
                              <motion.span initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                                className="flex items-center bg-gray-200 hover:bg-gray-300 px-2 py-1 my-1 rounded">
                                <span className="mr-2">{dateFrom || 'Any'} → {dateTo || 'Any'}</span>
                                <button className="ml-1 text-red-600 hover:font-bold" onClick={() => { setDateFrom(''); setDateTo(''); }}>✕</button>
                              </motion.span>
                            )}
                            {searchName && (
                              <motion.span initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                                className="flex items-center bg-gray-200 px-2 py-1 rounded">
                                <span className="mr-2">Search: {searchName}</span>
                                <button className="ml-1 text-red-600" onClick={() => { setSearchName(''); }}>✕</button>
                              </motion.span>
                            )}
                            <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={clearAll}
                              className="ml-2 text-sm text-red-400 hover:text-red-500 underline">Clear all</motion.button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="p-6">
              { /* DataTable section */ }
              {user?.role === "admin" ? (
                  <DataTable columns={columnsAdmView} data={filteredLeaves} progressPending={leavesLoading}
                    pagination highlightOnHover pointerOnHover striped />
              ) : (
                  <DataTable columns={columnsEmpView} data={filteredLeaves} progressPending={leavesLoading}
                    pagination highlightOnHover pointerOnHover striped />
              )}
            </div>
          </div>
    );
};

export default List;