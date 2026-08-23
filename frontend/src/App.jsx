import React from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import {BrowserRouter,Routes,Route,Navigate} from 'react-router-dom';

import PrivateRoutes from "./utils/PrivateRoutes";
import RoleBaseRoutes from "./utils/RoleBaseRoutes";

import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import EmployeeDashboard from "./pages/EmployeeDashboard"
import Settings from './pages/Settings'
import Help from './pages/Help'
import Notifications from './pages/Notifications'

/* Admin use  ******************************************************/
import AdminSummary from './components/dashboard-admin/AdminSummary';

import AddEmployee from './components/crud-employee/Add';
import EditEmployee from './components/crud-employee/Edit';
import ViewEmployee from './components/crud-employee/View';
import EmployeeList from './components/crud-employee/List';

import AddDepartment from './components/crud-department/Add';
import EditDepartment from './components/crud-department/Edit';
import DepartmentList from './components/crud-department/List';

import AddLeave from './components/crud-leave/Add';
import EditLeave from './components/crud-leave/Edit';
import ViewLeave from './components/crud-leave/View';
import ViewEmpLeaveList from './components/crud-leave/ListEmpView';
import ViewAdminLeaveList from './components/crud-leave/ListAdminView'

import AddSalary from './components/crud-salary/Add';
import AddBulkSalary from './components/crud-salary/AddBulkSalary'
import ViewEmpSalaryList from './components/crud-salary/ListEmpView';
import ViewAdminSalaryList from './components/crud-salary/ListAdminView';

import AddPayrollRun from './components/crud-payrollrun/Add';
import ViewPayrollRun from './components/crud-payrollrun/View';
import PayrollRunList from './components/crud-payrollrun/List';

/* Employee use  ******************************************************/
import Summary from './components/dashboard-employee/Summary';

import { isMotionComponent } from 'framer-motion';

function App() {
  return (
      <BrowserRouter>

        <ToastContainer position="top-center" autoClose={1000} hideProgressBar={false}
          newestOnTop={true} closeOnClick closeButton={false} rtl={false} pauseOnFocusLoss pauseOnHover draggable />
        <Routes>
          
          <Route path="/" element={<Navigate to="/admin-dashboard"/>}></Route>
          <Route path="/login" element={<Login/>}></Route>
          
          <Route path="/admin-dashboard" element = {
            <PrivateRoutes>
              <RoleBaseRoutes requiredRole={["admin"]}>  
                <AdminDashboard/>
              </RoleBaseRoutes>
            </PrivateRoutes>}>

            <Route index element={<AdminSummary/>}></Route>

            <Route path="/admin-dashboard/employee-add" element={<AddEmployee/>}></Route>
            <Route path="/admin-dashboard/employee/:id/edit" element={<EditEmployee/>}></Route>
            <Route path="/admin-dashboard/employee/:id" element={<ViewEmployee/>}></Route>
            <Route path="/admin-dashboard/employee-list" element={<EmployeeList/>}></Route>            

            <Route path="/admin-dashboard/department-list" element={<DepartmentList/>}></Route>
            <Route path="/admin-dashboard/department-add" element={<AddDepartment/>}></Route>
            <Route path="/admin-dashboard/department/:id/edit" element={<EditDepartment/>}></Route>

            <Route path="/admin-dashboard/leave-list" element={<ViewAdminLeaveList/>}></Route>
            <Route path="/admin-dashboard/leave/:id" element={<ViewLeave/>}></Route>
            <Route path="/admin-dashboard/employee/leave-list/:id" element={<ViewEmpLeaveList/>}></Route>

            <Route path="/admin-dashboard/salary-list" element={<ViewAdminSalaryList/>}></Route>
            <Route path="/admin-dashboard/employees/salary-list/:id" element={<ViewEmpSalaryList/>}></Route>
            <Route path="/admin-dashboard/salary/add" element={<AddSalary/>}></Route>
            <Route path="/admin-dashboard/salary/bulk-add" element={<AddBulkSalary/>}></Route>

            <Route path="/admin-dashboard/payrollrun-add" element={<AddPayrollRun/>} />
            <Route path="/admin-dashboard/payrollrun/:id" element={<ViewPayrollRun/>} />
            <Route path="/admin-dashboard/payrollrun-list" element={<PayrollRunList/>}></Route>
            
            <Route path="/admin-dashboard/settings" element={<Settings/>}></Route>
            <Route path="/admin-dashboard/help" element={<Help/>}></Route>
            <Route path="/admin-dashboard/notifications" element={<Notifications/>}></Route>
          </Route>

          <Route path="/employee-dashboard" element={
            <PrivateRoutes>
              <RoleBaseRoutes requiredRole={["admin","employee"]}></RoleBaseRoutes>
              <EmployeeDashboard/>
            </PrivateRoutes>
          }>
            <Route index element={<Summary/>}></Route>
            <Route path="/employee-dashboard/profile/:id" element={<ViewEmployee/>}></Route>

            <Route path="/employee-dashboard/leave-add" element={<AddLeave/>}></Route>
            <Route path="/employee-dashboard/leave/:id/edit" element={<EditLeave/>}></Route>
            <Route path="/employee-dashboard/leave-list/:id" element={<ViewEmpLeaveList/>}></Route>

            <Route path="/employee-dashboard/salary/:id" element={<ViewEmpSalaryList/>}></Route>

            <Route path="/employee-dashboard/settings" element={<Settings/>}></Route>
            <Route path="/employee-dashboard/help" element={<Help/>}></Route>
            <Route path="/employee-dashboard/notifications" element={<Notifications/>}></Route>
          </Route>

        </Routes>
      </BrowserRouter>
  );
}

export default App  