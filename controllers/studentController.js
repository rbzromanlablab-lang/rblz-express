
const Student = require("../models/Student");

// CREATE STUDENT
exports.createStudent = async (req, res, next) => {
    try {
        const newStudent =await new Student.create(req.body);

        // await newStudent.save();

        res.status(201).json({
            message: "Student Successfully Added!",
            student: newStudent
        });

    } catch (error) {
        next(error);
    }
};

// GET STUDENT BY ID
exports.getStudentById = async (req, res, next) => {
    try {
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json(student);

    } catch (error) {
        next(error);
    }
};

// UPDATE STUDENT
exports.updateStudent = async (req, res, next) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student Updated!",
            student: student
        });

    } catch (error) {
        next(error);
    }
};

// DELETE STUDENT
exports.deleteStudent = async (req, res, next) => {
    try {
        const student = await Student.findByIdAndDelete(
            req.params.id
        );

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student deleted!",
            student: student
        });

    } catch (error) {
        next(error);
    }
};

// GET ALL STUDENTS
exports.getAllStudents = async (req, res, next) => {
    try {
        const students = await Student.find();

        res.status(200).json(students);

    } catch (error) {
        next(error);
    }
};
