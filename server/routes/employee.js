import express from 'express'
import authMiddleware from '../middleware/authMiddleware.js'
import { addEmployee, upload, getEmployees, getEmployee, updateEmployee,
    deleteEmployee, fetchEmployeesByDepId } from '../controllers/employeeController.js'

const router=express.Router()

router.post('/add',authMiddleware, upload.single('image'), addEmployee)

router.get('/',authMiddleware,getEmployees)
// important: put the department route BEFORE the generic '/:id' route
router.get('/department/:id',authMiddleware,fetchEmployeesByDepId)
router.get('/:id',authMiddleware,getEmployee)

router.put('/:id',authMiddleware,updateEmployee)

router.delete('/:id',authMiddleware,deleteEmployee)

export default router