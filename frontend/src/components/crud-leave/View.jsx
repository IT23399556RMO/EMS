import React, { useEffect, useState } from 'react';
import {  useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import { FaUser, FaLock, FaStamp, FaRegArrowAltCircleRight, FaCalendarAlt  } from 'react-icons/fa'


const RangeCalendar = ({ startDate, endDate }) => {
  const start = new Date(startDate);
  const end = new Date(endDate);

  const normalize = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const startTs = normalize(start);
  const endTs = normalize(end);
  const todayTs = normalize(new Date());

  const buildMonthCells = (baseDate) => {
    const year = baseDate.getFullYear();
    const month = baseDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const offset = firstDay.getDay(); // Sunday-first
    const cells = [];

    for (let i = 0; i < offset; i++) cells.push(null);
    for (let d = 1; d <= lastDay.getDate(); d++) {
      cells.push(new Date(year, month, d));
    }
    while (cells.length % 7 !== 0) cells.push(null);

    return { cells, year, month };
  };

  const MonthPanel = ({ baseDate }) => {
    const { cells, year, month } = buildMonthCells(baseDate);
    const monthLabel = baseDate.toLocaleString('en-US', { month: 'long' });
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">Selected dates</p>
            <h4 className="text-lg font-semibold text-slate-800">{monthLabel} {year}</h4>
          </div>
          <FaCalendarAlt className="text-slate-400" />
        </div>

        <div className="grid grid-cols-7 gap-1 text-[11px] font-semibold text-slate-500 mb-2">
          {weekdays.map((d) => (
            <div key={d} className="text-center py-1">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, idx) => {
            if (!day) {
              return <div key={idx} className="h-9 rounded-xl opacity-0" />;
            }

            const dayTs = normalize(day);
            const inRange = dayTs >= startTs && dayTs <= endTs;
            const isStart = dayTs === startTs;
            const isEnd = dayTs === endTs;
            const isToday = dayTs === todayTs;

            return (
              <div
                key={idx}
                className={[
                  'h-9 rounded-xl flex items-center justify-center text-sm transition',
                  inRange ? 'bg-slate-900 text-white shadow-sm' : 'border border-slate-200 bg-white text-slate-700',
                  isStart || isEnd ? 'ring-2 ring-slate-400' : '',
                  isToday ? 'font-bold' : '',
                ].join(' ')}
                title={day.toDateString()}
              >
                {day.getDate()}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const sameMonth =
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth();

  return (
    <div className="grid grid-cols-1 gap-4">
      <MonthPanel baseDate={start} />
      {!sameMonth && <MonthPanel baseDate={end} />}
    </div>
  );
};

const ViewLeave = () => {

  const{id} = useParams();
  const[leave,setLeave] = useState(null);
  const navigate = useNavigate()

  const location = useLocation()
  const from = location.state?.from || "admin"

  useEffect(() => {

    const fetchLeave = async() => {
      try{
        const response=await axios.get(`http://localhost:5000/api/leave/detail/${id}`,{
          headers:{"Authorization":`Bearer ${localStorage.getItem('token')}`},
        });

        if(response.data.success){
          setLeave(response.data.leave)
        }
      }
      catch(error){
        if(error.response && !error.response.data.success){
          alert(error.response.data.error)
        }
      }
    };
    fetchLeave();
  },[]);

  const changeStatus = async(id,status) => {
    try{
      const response=await axios.put(`http://localhost:5000/api/leave/${id}`,{status},{
        headers:{ "Authorization":`Bearer ${localStorage.getItem('token')}` },
      });
      if(response.data.success){
        if(from==="employee"){
          navigate(-1)
        } else {
          navigate('/admin-dashboard/leave-list')
        }
      }
    }
    catch(error){
      if(error.response && !error.response.data.success){
        alert(error.response.data.error)
      }
    }
  }

  return (
    <>{leave ? (
        <div>
          {/* Headbar section */}
          <div className="flex relative justify-between items-center bg-gray-800 h-14 -mt-14 px-6 my_font_family">
            <div className="flex items-center">
              <h3 className="text-white">Manage Employee Leave Information : </h3>
              <img src={`http://localhost:5000/uploads/${leave.employeeId.userId.profileImage}`} className="w-10 h-10 mx-2 border rounded-full"/>
              <h3 className="text-white">{leave.employeeId.userId.name}</h3>
            </div>
          </div>
          {/* View section */}
          <div className="p-6 space-y-6">
            <div className="w-full bg-white p-8 rounded-md shadow-md">
              <div className='space-y-8'>
                <div className='grid grid-cols-3 gap-0'>
                  <div className='col-span-2 space-y-3'>
                    <h3 className="my_font_family font-bold mb-6">Leave information : <span className='text-xl'>{leave.leaveType}</span></h3>
                    <div className=' grid grid-cols-2'>
                      <div className='space-y-3'>
                        <div className="flex space-x-3">
                          <p className="w-32">Employee Id</p>
                          <p className="font-medium">: {leave.employeeId.employeeId}</p>
                        </div>
                        <div className="flex space-x-3">
                          <p className="w-32">Department</p>
                          <p className="font-medium">: {leave.employeeId.department.dep_name}</p>
                        </div>
                      </div>
                      <div className='space-y-3'>
                        <div className="flex space-x-3">
                          <p className="w-32">Start Date</p>
                          <p className="font-medium">: {new Date(leave.startDate).toISOString().slice(0,10)}</p>
                          <p className="font-medium">  {new Date(leave.startDate).toDateString().slice(0,3)}</p>
                        </div>
                        <div className="flex space-x-3">
                          <p className="w-32">End Date</p>
                          <p className="font-medium">: {new Date(leave.endDate).toISOString().slice(0,10)}</p>
                          <p className="font-medium">  {new Date(leave.endDate).toDateString().slice(0,3)}</p>
                        </div>
                        <div className="flex space-x-3">
                          <p className="w-32">Number of days</p>
                          <p className="font-medium">: {leave.days}</p>
                        </div>
                      </div>
                    </div>
                    <hr className='bg-gray-500 h-0.5'/>
                    <div className="flex space-x-3 ">
                      <p className="w-32">Reason</p>
                      <p className="font-medium">: {leave.reason}</p>
                    </div>
                  </div>
                  <div className='xl:col-span-1'>
                    <RangeCalendar startDate={leave.startDate} endDate={leave.endDate} />
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full bg-white p-8 rounded-md shadow-md">
              <div className='col-span-2 space-y-3'>
                <div className="flex space-x-3">
                  <p className="w-32">Current Status</p>
                  <p className="font-medium">: {leave.status}</p>
                </div>
                <div className="flex space-x-3">
                  <p className="w-32">Action</p>
                  <p className="font-medium">: </p>
                  { leave.status==="Pending" && (
                      <div  className="flex space-x-2">
                        <div id="bt_section" className='relative'>
                          <button className="px-2 py-1 bg-teal-400 hover:bg-teal-600 hover:text-white flex items-center border-2 border-black rounded-lg border-2 border-black rounded-lg" onClick={()=>changeStatus(leave._id,"Approved")}><FaStamp className='mr-2'/>Approve</button>
                          <div id="bt_text_main" className='text-sm my_font_family'><p>Approve leave</p></div>
                        </div>
                        <div id="bt_section" className='relative'>
                          <button className="px-2 py-1 bg-red-400 hover:bg-red-600 hover:text-white flex items-center border-2 border-black rounded-lg" onClick={()=>changeStatus(leave._id,"Rejected")}><FaRegArrowAltCircleRight className='mr-2'/>Reject</button>
                          <div id="bt_text_main" className='text-sm my_font_family'><p>Reject leave</p></div>
                        </div>
                      </div>
                  )}
                  { leave.status==="Approved" && (
                      <div  className="flex space-x-2">
                        <div id="bt_section" className='relative'>
                          <button id="bt_button" className="px-2 py-1 bg-teal-400 hover:bg-gray-600 hover:text-white flex items-center border-2 border-black rounded-lg" disabled><FaStamp className='mr-2'/> Approve</button>
                          <div id="bt_text_main" className='text-sm my_font_family'><p>Already approved</p></div>
                        </div>
                        <div id="bt_section" className='relative'>
                          <button id="bt_button" className="px-2 py-1 bg-red-400 hover:bg-red-600 hover:text-white flex items-center border-2 border-black rounded-lg" onClick={()=>changeStatus(leave._id,"Rejected")}><FaRegArrowAltCircleRight className='mr-2'/> Reject</button>
                          <div id="bt_text_main" className='text-sm my_font_family'><p>Reject leave</p></div>
                        </div>
                      </div>
                  )}
                  { leave.status==="Rejected" && (
                      <div  className="flex space-x-2">
                        <div id="bt_section" className='relative'>
                          <button className="px-2 py-1 bg-teal-400 hover:bg-teal-600 hover:text-white flex items-center border-2 border-black rounded-lg" onClick={()=>changeStatus(leave._id,"Approved")}><FaStamp className='mr-2'/> Approve</button>
                          <div id="bt_text_main" className='text-sm my_font_family'><p>Approve leave</p></div>
                          </div>
                        <div id="bt_section" className='relative'>
                          <button className="px-2 py-1 bg-red-400 hover:bg-gray-600 hover:text-white flex items-center border-2 border-black rounded-lg" disabled><FaRegArrowAltCircleRight className='mr-2'/> Reject</button>
                          <div id="bt_text_main" className='text-sm my_font_family'><p>Already rejected</p></div>
                        </div>
                      </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
    ):<div>Loading .....</div>}</>
  )
}

export default ViewLeave;