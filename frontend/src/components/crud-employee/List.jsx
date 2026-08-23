import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { EmployeeButtons, columns } from '../../utils/EmployeeHelper';
import DataTable from 'react-data-table-component';
import axios from 'axios';
import { FaUserPlus, FaSearch, FaFilter, FaMale, FaFemale, FaBirthdayCake , FaRing, FaArrowCircleDown, FaArrowAltCircleRight } from 'react-icons/fa';
import Select, { components } from 'react-select';
import { motion, AnimatePresence } from 'framer-motion';

/* --- react-select small custom option + chip label with icons (keeps consistent look) --- */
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

/* --- select styles (kept same style approach as other pages) --- */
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

const EmployeeList = () => {
    const [employees, setEmployees] = useState([]);
    const [empLoading, setEmpLoading] = useState(false);
    const [filteredEmployees, setFilteredEmployees] = useState([]);

    // filter UI + state (kept names for parity)
    const [showFilters, setShowFilters] = useState(false);
    const [searchText, setSearchText] = useState(''); // replaces previous inline search handling
    const [selectedDepartments, setSelectedDepartments] = useState([]);
    const [selectedGenders, setSelectedGenders] = useState([]);
    const [selectedTypes, setSelectedTypes] = useState([]);
    const [selectedMarital, setSelectedMarital] = useState([]);
    const [selectedAgeGroups, setSelectedAgeGroups] = useState([]);

    // fetch employees
    const fetchEmployees = useCallback(async () => {
        setEmpLoading(true);
        try {
            const response = await axios.get('http://localhost:5000/api/employee', {
                headers: { "Authorization": `Bearer ${localStorage.getItem('token')}` },
            });

            if (response.data.success) {
                let sno = 1;
                const data = response.data.employees.map((emp) => ({
                    _id: emp._id,
                    sno: sno++,
                    dep_name: emp.department ? emp.department.dep_name : '—',
                    name: emp.userId ? emp.userId.name : '—',
                    employeeId: emp.employeeId,
                    phone: emp.phone,
                    email: emp.userId?.email,
                    dob: emp.dob,
                    gender: emp.gender,
                    maritalStatus: emp.maritalStatus,
                    type: emp.type,
                    profileImage: (
                        <img className="rounded-full h-10 w-10 border border-2 border-gray-400" alt="Profile"
                            src={ emp.userId && emp.userId.profileImage ? `http://localhost:5000/uploads/${emp.userId.profileImage}` : '/default-profile.png' }/>
                    ),
                    action: <EmployeeButtons Id={emp._id} onEmployeeDelete={fetchEmployees} />,
                }));
                setEmployees(data);
                setFilteredEmployees(data);
            }
        } catch (error) {
            if (error.response && !error.response.data.success) {
                alert(error.response.data.error);
            } else {
                console.error(error);
            }
        } finally {
            setEmpLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchEmployees();
    }, [fetchEmployees]);

    /* ---------- derive options from employees ---------- */
    const departmentOptions = useMemo(() => {
        const setDept = [...new Set(employees.map(e => e.dep_name).filter(Boolean))];
        return setDept.map(d => ({ value: d, label: d, icon: <FaUserPlus /> }));
    }, [employees]);

    const genderOptions = [
      { value: 'Male', label: 'Male', icon: <FaMale /> },
      { value: 'Female', label: 'Female', icon: <FaFemale /> },
    ];

    const typeOptions = [
        { value: 'Permanent', label: 'Permanent', icon: <FaArrowCircleDown /> },
        { value: 'Temperory', label: 'Temperory', icon: <FaArrowAltCircleRight /> },
      ];

    const maritalOptions = useMemo(() => {
        const setM = [...new Set(employees.map(e => e.maritalStatus).filter(Boolean))];
        // if empty, provide common defaults
        if (setM.length === 0) {
          return [
            { value: 'Single', label: 'Single' },
            { value: 'Married', label: 'Married' },
            { value: 'Divorced', label: 'Divorced' },
          ];
        }
        return setM.map(m => ({ value: m, label: m, icon: <FaRing/> }));
    }, [employees]);

    const ageGroupOptions = [
      { value: '18-25', label: '18-25', icon: <FaBirthdayCake /> },
      { value: '25-32', label: '25-32', icon: <FaBirthdayCake /> },
      { value: '32-39', label: '32-39', icon: <FaBirthdayCake /> },
      { value: '39-46', label: '39-46', icon: <FaBirthdayCake /> },
      { value: '46-53', label: '46-53', icon: <FaBirthdayCake /> },
      { value: '53+',   label: '53+',   icon: <FaBirthdayCake /> },
    ];

    /* ---------- helper: calculate age from dob ---------- */
    const calcAge = (dob) => {
        if (!dob) return null;
        const d = (dob instanceof Date) ? dob : new Date(dob);
        if (isNaN(d.getTime())) return null;
        const diff = Date.now() - d.getTime();
        return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
    };

    /* ---------- filter logic (applies search + all selected filters) ---------- */
    useEffect(() => {
        let data = [...employees];

        // searchText filters name or department (keeps previous behavior)
        if (searchText && searchText.trim() !== '') {
            const q = searchText.toLowerCase();
            data = data.filter(emp =>
                (emp.name && emp.name.toLowerCase().includes(q)) ||
                (emp.dep_name && emp.dep_name.toLowerCase().includes(q))
            );
        }
        // department filter
        if (selectedDepartments && selectedDepartments.length) {
            const vals = selectedDepartments.map(d => d.value);
            data = data.filter(emp => vals.includes(emp.dep_name));
        }
        // gender filter
        if (selectedGenders && selectedGenders.length) {
            const vals = selectedGenders.map(g => g.value);
            data = data.filter(emp => vals.includes(emp.gender));
        }
        // type filter
        if (selectedTypes && selectedTypes.length) {
            const vals = selectedTypes.map(t=> t.value);
            data = data.filter(emp => vals.includes(emp.type));
        }
        // marital status filter
        if (selectedMarital && selectedMarital.length) {
            const vals = selectedMarital.map(m => m.value);
            data = data.filter(emp => vals.includes(emp.maritalStatus));
        }
        // age group filter (multi)
        if (selectedAgeGroups && selectedAgeGroups.length) {
            const groups = selectedAgeGroups.map(g => g.value);
            data = data.filter(emp => {
                const age = calcAge(emp.dob);
                if (age === null) return false;
                // check membership
                for (let g of groups) {
                    if (g === '18-25' && age >= 18 && age <= 25) return true;
                    if (g === '25-32' && age > 25 && age <= 32) return true;
                    if (g === '32-39' && age > 32 && age <= 39) return true;
                    if (g === '39-46' && age > 39 && age <= 46) return true;
                    if (g === '46-53' && age > 46 && age <= 53) return true;
                    if (g === '53+'   && age > 53) return true;
                }
                return false;
            });
        }

        setFilteredEmployees(data);
    }, [searchText, selectedDepartments, selectedGenders, selectedTypes, selectedMarital, selectedAgeGroups, employees]);

    /* ---------- clear all filters ---------- */
    const clearAll = () => {
        setSelectedDepartments([]);
        setSelectedGenders([]);
        setSelectedTypes([]);
        setSelectedMarital([]);
        setSelectedAgeGroups([]);
        setSearchText('');
        setFilteredEmployees(employees);
    };

    const activeFilterCount =
      (selectedDepartments?.length || 0) +
      (selectedGenders?.length || 0) +
      (selectedTypes?.length || 0) +
      (selectedMarital?.length || 0) +
      (selectedAgeGroups?.length || 0) +
      (searchText ? 1 : 0);

    return (
        <div>
            {/* Headbar section */}
            <div className="flex relative justify-between items-center bg-gray-800 h-14 -mt-14 px-6 my_font_family">
                <h3 className="text-white">Manage Employees Information</h3>
                <div className="items-center flex space-x-6">
                    <div id="bt_section" className='relative'>
                        <Link to="/admin-dashboard/employee-add" className="p-1 bg-black border-2 border-white rounded-full block float-right text-blue-400 hover:text-teal-300">
                            <FaUserPlus/>
                        </Link>
                        <p id="bt_text_main" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white z-50">Add new employee</p>
                    </div>
                    {activeFilterCount > 0 && (
                      <div className="flex items-center border p-1 bg-black space-x-2">
                        <p className='text-sm text-white'>Active filters : </p>
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-red-600 text-white text-xs">
                          {activeFilterCount}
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
                        <input type="text" placeholder="Search - Employee name | Department"
                            className="my-1 px-2 border rounded-r w-80" value={searchText} onChange={(e) => setSearchText(e.target.value)} />
                    </div>
                </div>
            </div>

            {/* Filter panel (hidden by default) */}
            <AnimatePresence>
              {showFilters && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                  <div>
                    {/* Close button (hides panel only) */}
                    <div id="bt_section" className='absolute bg-red-500 right-0'>
                        <button id="" className="bg-black text-white font-bold px-2.5 block hover:bg-red-500" onClick={() => setShowFilters(false)}>X</button>
                        <p id="bt_text_main" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white z-50">Close filter section</p>
                    </div>
                    {/* Filters selection section */}
                    <div className='px-6 space-x-2 bg-gray-400'>
                        <div className="flex grid grid-cols-5 gap-x-8 py-2 mr-2">
                             <Select isMulti options={departmentOptions} value={selectedDepartments} onChange={setSelectedDepartments}
                                placeholder="Departments" styles={selectStyles} components={{ Option, MultiValueLabel }} />
                            <Select isMulti options={genderOptions} value={selectedGenders} onChange={setSelectedGenders}
                                placeholder="Gender" styles={selectStyles} components={{ Option, MultiValueLabel }}/>
                            <Select isMulti options={typeOptions} value={selectedTypes} onChange={setSelectedTypes}
                                placeholder="Type" styles={selectStyles} components={{ Option, MultiValueLabel }}/>
                            <Select isMulti options={maritalOptions} value={selectedMarital} onChange={setSelectedMarital}
                                placeholder="Marital Status" styles={selectStyles} components={{ Option, MultiValueLabel }}/>
                            <Select isMulti options={ageGroupOptions} value={selectedAgeGroups} onChange={setSelectedAgeGroups}
                                placeholder="Age Group" styles={selectStyles} components={{ Option, MultiValueLabel }}/>
                        </div>
                    </div>
                    {/* Animated chips - selected filters displaying section */}
                    <div className='bg-gray-800 px-6'>
                      <AnimatePresence>
                        {(selectedDepartments.length || selectedGenders.length || selectedTypes.length ||  selectedMarital.length || selectedAgeGroups.length || searchText) && (
                          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="gap-2 flex flex-wrap">
                            {selectedDepartments.map(d => (
                              <motion.span key={d.value} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                                className="flex items-center bg-blue-200 hover:bg-blue-300 px-2 py-1 my-1 rounded">
                                <span className="mr-2">{d.label}</span>
                                <button className="ml-1 text-red-600 hover:font-bold" onClick={() => setSelectedDepartments(prev => prev.filter(x => x.value !== d.value))}>✕</button>
                              </motion.span>
                            ))}
                            {selectedGenders.map(g => (
                              <motion.span key={g.value} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                                className="flex items-center bg-gray-200 hover:bg-gray-300 px-2 py-1 my-1 rounded">
                                <span className="mr-2">{g.label}</span>
                                <button className="ml-1 text-red-600 hover:font-bold" onClick={() => setSelectedGenders(prev => prev.filter(x => x.value !== g.value))}>✕</button>
                              </motion.span>
                            ))}
                            {selectedTypes.map(t => (
                              <motion.span key={t.value} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                                className="flex items-center bg-gray-200 hover:bg-gray-300 px-2 py-1 my-1 rounded">
                                <span className="mr-2">{t.label}</span>
                                <button className="ml-1 text-red-600 hover:font-bold" onClick={() => setSelectedTypes(prev => prev.filter(x => x.value !== t.value))}>✕</button>
                              </motion.span>
                            ))}
                            {selectedMarital.map(m => (
                              <motion.span key={m.value} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                                className="flex items-center bg-blue-100 hover:bg-blue-200 text-blue-800 px-2 py-1 my-1 rounded">
                                <span className="mr-2">{m.label}</span>
                                <button className="ml-1 text-red-600 hover:font-bold" onClick={() => setSelectedMarital(prev => prev.filter(x => x.value !== m.value))}>✕</button>
                              </motion.span>
                            ))}
                            {selectedAgeGroups.map(a => (
                              <motion.span key={a.value} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                                className="flex items-center bg-gray-200 hover:bg-gray-300 px-2 py-1 my-1 rounded">
                                <span className="mr-2">{a.label}</span>
                                <button className="ml-1 text-red-600 hover:font-bold" onClick={() => setSelectedAgeGroups(prev => prev.filter(x => x.value !== a.value))}>✕</button>
                              </motion.span>
                            ))}
                            {searchText && (
                              <motion.span initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                                className="flex items-center bg-gray-200 px-2 py-1 rounded">
                                <span className="mr-2">Search: {searchText}</span>
                                <button className="ml-1 text-red-600" onClick={() => setSearchText('')}>✕</button>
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

            {/* DataTable section */}
            <div className="p-6">
                <DataTable columns={columns} data={filteredEmployees} progressPending={empLoading}
                  pagination highlightOnHover pointerOnHover striped />
            </div>
        </div>
    );
};

export default EmployeeList;