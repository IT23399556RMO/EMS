import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRouter from './routes/auth.js';
import connectToDatabase from './db/db.js';
import dashboardRouter from './routes/dashboard.js'
import employeeRouter from './routes/employee.js'
import departmentRouter from './routes/department.js'
import leaveRouter from './routes/leave.js'
import salaryRouter from './routes/salary.js'
import payrollRunRouter from './routes/payrollRun.js';
import settingRouter from './routes/setting.js'

dotenv.config(); // Load environment variables

const app = express();

app.use(cors({
    origin: '*',
    methods: ['GET','POST','PUT','DELETE'],
    allowHeaders: ['Content-Type','Authorization']
}));
app.use(express.json());
app.use( "/uploads" ,express.static('public/uploads'));
app.use('/api/auth', authRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/employee', employeeRouter);
app.use('/api/department', departmentRouter);
app.use('/api/leave', leaveRouter);
app.use('/api/salary', salaryRouter);
app.use('/api/payroll-run', payrollRunRouter);
app.use('/api/settings', settingRouter);

connectToDatabase();

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
});