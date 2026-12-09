const express = require('express');
const Student = require('../models/Student');

const router = express.Router();

const {
    createStudent,
    getStudentById,
    updateStudent,
    deleteStudent,
    getAllStudents
}=require("../controllers/studentController");


// CREATE: Add a student
router.post('/', async (req, res) => {
    try {
        const student = await Student.create(req.body);
        res.status(201).json(student);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// READ: Get all students
router.get('/', async (req, res) => {
    try {
        const students = await Student.find();
        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// READ: Get one student by ID
router.get('/:id', async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        res.status(200).json(student);
    } catch (error) {
        res.status(400).json({ message: 'Invalid student ID' });
    }
});

// UPDATE: Edit a student by ID
router.put('/:id', async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        res.status(200).json(student);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE: Remove a student by ID
router.delete('/:id', async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        res.status(200).json({ message: 'Student deleted successfully!' });
    } catch (error) {
        res.status(400).json({ message: 'Invalid student ID' });
    }
});

//CREATE
    router.post('/',createStudent);

//READ ALL
    router.get('/',getAllStudents);

//READ BY ID
    router.get('/:id',getStudentById);  

//UPDATE
    router.put('/:id',updateStudent);

//DELETE
    router.delete('/:id',deleteStudent);
module.exports = router;
