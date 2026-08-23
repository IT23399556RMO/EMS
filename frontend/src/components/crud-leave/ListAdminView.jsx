import React, { useEffect, useState, useMemo } from 'react';
import DataTable from 'react-data-table-component';
import axios from 'axios';
import Select, { components } from 'react-select';
import { motion, AnimatePresence } from 'framer-motion';
import { columns, LeaveButtons } from '../../utils/LeaveHelper';
import { FaTimesCircle, FaCheckCircle, FaHourglassHalf, FaSearch, FaBuilding, FaTags,  FaFilter } from 'react-icons/fa';

/* custom select option + chip label with icons */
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

/* custom react-select styles (unchanged) */
const selectStyles = {
  control: (base) => ({ ...base, backgroundColor: '#000', borderColor: '#333', borderRadius: 8, minHeight: 38 }),
  menu: (base) => ({ ...base, backgroundColor: '#111' }),
  option: (base, state) => ({ ...base, backgroundColor: state.isFocused ? '#1f2937' : '#111', color: '#fff', cursor: 'pointer' }),
  multiValue: (base) => ({ ...base, backgroundColor: '#1f2937', borderRadius: 999 }),
  multiValueLabel: (base) => ({ ...base, color: '#fff', fontSize: 12 }),
  placeholder: (base) => ({ ...base, color: 'rgb(209 213 219)' }), // same as gray-300
  singleValue: (base) => ({ ...base, color: '#fff' }),
  input: (base) => ({ ...base, color: 'rgb(209 213 219)' }),
};

const Table = () => {
  const [leaves, setLeaves] = useState([]);
  const [filteredLeaves, setFilteredLeaves] = useState([]);

  const [searchName, setSearchName] = useState('');
  const [departments, setDepartments] = useState([]); // react-select option objects
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [showFilters, setShowFilters] = useState(false);

  const fetchLeaves = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/leave', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      if (res.data.success) {
        let sno = 1;
        const data = res.data.leaves.map((leave) => ({
          _id: leave._id,
          sno: sno++,
          employeeId: String(leave.employeeId.employeeId),
          name: leave.employeeId.userId.name,
          leaveType: leave.leaveType,
          department: leave.employeeId.department?.dep_name || '',
          startDate: new Date(leave.startDate).toISOString().slice(0,10),
          endDate: new Date(leave.endDate).toISOString().slice(0,10),
          days: leave.days,
          status: leave.status,
          action: <LeaveButtons Id={leave._id} />,
        }));
        setLeaves(data);
        setFilteredLeaves(data);
      }
    } catch (err) {
      alert(err.response?.data?.error || err.message);
    }
  };

  useEffect(() => { fetchLeaves(); }, []);

  const departmentOptions = useMemo(() =>
    [...new Set(leaves.map(l => l.department).filter(Boolean))].map(d => ({ value: d, label: d, icon: <FaBuilding /> })), [leaves]);

  const leaveTypeOptions = useMemo(() =>
    [...new Set(leaves.map(l => l.leaveType).filter(Boolean))].map(t => ({ value: t, label: t, icon: <FaTags /> })), [leaves]);

  const statusOptions = [
    { value: 'Pending', label: 'Pending', icon: <FaHourglassHalf /> },
    { value: 'Approved', label: 'Approved', icon: <FaCheckCircle /> },
    { value: 'Rejected', label: 'Rejected', icon: <FaTimesCircle /> },
  ];

  useEffect(() => {
    let data = [...leaves];

    if (searchName) data = data.filter(l => l.name.toLowerCase().includes(searchName.toLowerCase()));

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

  const activeFilterCount =
    (departments?.length || 0) +
    (leaveTypes?.length || 0) +
    (statuses?.length || 0) +
    (dateFrom ? 1 : 0) +
    (dateTo ? 1 : 0) +
    (searchName ? 1 : 0);

  return (
    <div>
      {/* Headbar section  */}
      <div className="flex relative justify-between items-center bg-gray-800 h-14 -mt-14 px-6 my_font_family">
          <h3 className="text-white">Manage Employees' Leave Information</h3>
          <div className="items-center flex space-x-6">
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
                <input type="text" placeholder="Search - Employee Name" value={searchName}
                    className="my-1 px-2 border rounded-r w-80" onChange={(e) => setSearchName(e.target.value)}/>
            </div>
          </div>
      </div>

      {/* Filter panel (hidden by default) */}
      <AnimatePresence>
        {showFilters && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div>
              {/* Close Filters button (only hides; DOES NOT clear selected filters) */}
              <div id="bt_section" className='absolute bg-red-500 right-0'>
                <button id="" className="bg-black text-white font-bold px-2.5 block hover:bg-red-500" onClick={() => setShowFilters(false)}>X</button>
                <p id="bt_text_main" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white z-50">Close filter section</p>
              </div>
              {/* Filters selection section */}
              <div className='px-6 space-x-2 bg-gray-40 0'>
                <div className="flex grid grid-cols-4 gap-x-8 py-2 mr-2">
                  <Select isMulti options={departmentOptions} value={departments} onChange={setDepartments}
                    placeholder="Departments" styles={selectStyles} components={{ Option, MultiValueLabel }} />
                  <Select isMulti options={leaveTypeOptions} value={leaveTypes} onChange={setLeaveTypes}
                    placeholder="Leave Types" styles={selectStyles} components={{ Option, MultiValueLabel }} />
                  <Select isMulti options={statusOptions} value={statuses} onChange={setStatuses}
                    placeholder="Status" styles={selectStyles} components={{ Option, MultiValueLabel }} />
                  <div className="flex justify-between items-center bg-black rounded p-1">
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

      { /* DataTable section */}
      <div className='p-6'>
        <DataTable columns={columns} data={filteredLeaves} pagination highlightOnHover 
          pointerOnHover striped/>
      </div>
    </div>
  );
};

export default Table;