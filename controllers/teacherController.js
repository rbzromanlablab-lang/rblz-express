
const Teacher = require('../models/Teacher');
const mongoose = require('mongoose');

const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// CREATE TEACHER
exports.createTeacher = async (req, res, next) => {
    try {
        const teacher = await Teacher.create(req.body);

        res.status(201).json({
            message: 'Teacher successfully added!',
            teacher
        });
    } catch (error) {
        next(error);
    }
};

// GET ALL TEACHERS + SEARCH + PAGINATION
exports.getAllTeachers = async (req, res, next) => {
    try {
        const requestedPage = Number.parseInt(req.query.page, 10);
        const requestedLimit = Number.parseInt(req.query.limit, 10);

        const page = Number.isInteger(requestedPage) && requestedPage > 0
            ? requestedPage
            : 1;

        const limit = Number.isInteger(requestedLimit) && requestedLimit > 0
            ? Math.min(requestedLimit, 100)
            : 10;

        const search = (req.query.search || '').trim();
        const id = (req.query.id || '').trim();

        const filter = {};

        // SEARCH BY TEACHER ID (MongoDB _id)
        if (id) {
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    message: 'Invalid Teacher ID.'
                });
            }

            filter._id = new mongoose.Types.ObjectId(id);
        }

        // SEARCH BY NAME, EMAIL, DEPARTMENT OR SPECIALIZATION
        if (search) {
            const pattern = new RegExp(escapeRegExp(search), 'i');

            filter.$or = [
                { name: pattern },
                { email: pattern },
                { department: pattern },
                { specialization: pattern }
            ];
        }

        const total = await Teacher.countDocuments(filter);

        const totalPages = Math.max(1, Math.ceil(total / limit));

        const currentPage = Math.min(page, totalPages);

        const teachers = await Teacher.find(filter)
            .sort({ createdAt: -1, _id: -1 })
            .skip((currentPage - 1) * limit)
            .limit(limit);

        res.status(200).json({
            teachers,
            pagination: {
                page: currentPage,
                limit,
                total,
                totalPages,
                hasPreviousPage: currentPage > 1,
                hasNextPage: currentPage < totalPages
            }
        });

    } catch (error) {
        next(error);
    }
};

// GET TEACHER BY ID
exports.getTeacherById = async (req, res, next) => {
    try {
        const teacher = await Teacher.findById(req.params.id);

        if (!teacher) {
            return res.status(404).json({
                message: 'Teacher not found'
            });
        }

        res.status(200).json(teacher);

    } catch (error) {
        next(error);
    }
};

// UPDATE TEACHER
exports.updateTeacher = async (req, res, next) => {
    try {
        const teacher = await Teacher.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!teacher) {
            return res.status(404).json({
                message: 'Teacher not found'
            });
        }

        res.status(200).json({
            message: 'Teacher updated!',
            teacher
        });

    } catch (error) {
        next(error);
    }
};

// DELETE TEACHER
exports.deleteTeacher = async (req, res, next) => {
    try {
        const teacher = await Teacher.findByIdAndDelete(req.params.id);

        if (!teacher) {
            return res.status(404).json({
                message: 'Teacher not found'
            });
        }

        res.status(200).json({
            message: 'Teacher deleted successfully!'
        });

    } catch (error) {
        next(error);
    }
};
