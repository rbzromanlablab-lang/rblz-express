
// ==========================================
// MODULE 8
// EXPRESS JS AND DATABASE INTEGRATION WITH MONGODB
// ==========================================

require('dotenv').config();

const express = require('express');
const connectDB = require('./config/database');
const Student = require('./models/Student');
const studentRoutes = require('./routes/studentRoute');
const teacherRoutes = require('./routes/teacherRoute');
const authRoutes = require('./routes/authRoute');
const authMiddleware = require('./middleware/authMiddleware');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.set('trust proxy', 1);


// ==========================================
// MIDDLEWARE
// ==========================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public', { index: false }));
app.use((req, res, next) => {
    res.cookie = (name, value, options = {}) => {
        const attributes = [`${name}=${encodeURIComponent(value)}`, `Max-Age=${Math.floor((options.maxAge || 0) / 1000)}`, `Path=/`];
        if (options.httpOnly) attributes.push('HttpOnly');
        if (options.sameSite) attributes.push(`SameSite=${options.sameSite}`);
        if (options.secure) attributes.push('Secure');
        res.append('Set-Cookie', attributes.join('; '));
    };
    res.clearCookie = name => res.append('Set-Cookie', `${name}=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax`);
    next();
});


// ==========================================
// HOME ROUTE
// ==========================================

app.get('/', (req, res) => {
    res.redirect('/login');
});

app.get('/students', (req, res) => {
    res.redirect('/index.html');
});

app.get('/teachers', (req, res) => {
    res.redirect('/teachers.html');
});

app.get('/login', (req, res) => {
    res.redirect('/login.html');
});


// ==========================================
// STUDENT ROUTES
// ==========================================

app.use("/api/students", authMiddleware, studentRoutes);
app.use('/api/auth', authRoutes);
app.use("/api/teachers", authMiddleware, teacherRoutes);


// ==========================================
// DELETE:
// ==========================================

app.get("/api/deleteStudent", (req, res) => {

});


// ==========================================
// UPDATE: Modifying an Existing Document
// ==========================================

app.get("/api/updateCourse", (req, res) => {

    Student.updateMany(
        { course: "BSIT" },
        { $set: { course: "BSBA" } }
    )
    .then((result) => {
        // console.log(students);
        res.status(200).json("Course Updated!");

    })
    .catch((error) => {
        // console.log("Error:", error.message)
        res.json(error.message);
    });

});


// ==========================================
// UPDATE: Modifying an Existing Document
// ==========================================

app.get("/api/updateStudent", (req, res) => {

});


// ==========================================
// READ: Retrieving Documents
// D. Find documents using conditions
// ==========================================

app.get("/api/viewAllStudents", (req, res) => {

    Student.find({ course: { $in: ["BSIT"] } })
    .then((students) => {
        // console.log(students);
        res.status(200).json(students);

    })
    .catch((error) => {
        // console.log("Error:", error.message)
        res.json(error.message);
    });

});


// ==========================================
// READ: Retrieving Documents
// C. Find documents using ID
// ==========================================

app.get("/api/viewStudentID", (req, res) => {

});


// ==========================================
// READ: Retrieving Documents
// B. Find documents using a specific field
// ==========================================


// ==========================================
// READ: Retrieving Documents
// A. Find all documents in a collection
// ==========================================

app.get("/api/viewAllStudent", (req, res) => {

    Student.find()
    .then((students) => {
        // console.log(students);
        res.status(200).json(students);

    })
    .catch((error) => {
        // console.log("Error:", error.message)
        res.json(error.message);
    });

});


// ==========================================
// CREATE: addStudents
// ==========================================

app.get('/api/addStudent', async (req, res) => {

    const newStudent = new Student({
        name: "Roman",
        email: "beng@gmail.com",
        course: "BSIT",
        yearLevel: 4
    });

    newStudent.save()
    .then((student) => {
        console.log("Student Successfully Added!");
        res.status(201).json(student);
        console.log(student);
    })
    .catch((error) => {
        console.log("Error:", error.message);
        res.status(400).json({
            message: error.message
        });
    });

});


// ==========================================
// CREATE STUDENT
// ==========================================

app.post('/api/addStudent', async (req, res) => {

    try {
        const student = new Student(req.body);
        await student.save();

        res.status(201).json(student);

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }

});


// ==========================================
// UPDATE STUDENT
// ==========================================

app.put('/api/updateStudent/:id', async (req, res) => {

    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        res.json(student);

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }

});


// ==========================================
// DELETE STUDENT
// ==========================================

app.delete('/api/deleteStudent/:id', async (req, res) => {

    try {
        const student = await Student.findByIdAndDelete(
            req.params.id
        );

        if (!student) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        res.json({
            message: 'Student deleted successfully!'
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }

});


// ==========================================
// STUDENT PROFILE PAGE
// ==========================================

app.get('/student/:id', async (req, res) => {

    try {
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).send('Student not found');
        }

        res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Student Profile</title>
                <link rel="stylesheet" href="/style.css">
            </head>

            <body>
                <main class="profile-page">

                    <a class="back-link" href="/">
                        ← Back to students
                    </a>

                    <section class="profile-card">

                        <div class="profile-avatar" aria-hidden="true">
                            ${escapeHTML(student.name).charAt(0).toUpperCase()}
                        </div>

                        <p class="profile-label">
                            STUDENT PROFILE
                        </p>

                        <h1>${escapeHTML(student.name)}</h1>

                        <p class="profile-email">
                            ${escapeHTML(student.email)}
                        </p>

                        <div class="profile-details">

                            <div class="profile-detail">
                                <span>Course</span>
                                <strong>${escapeHTML(student.course)}</strong>
                            </div>

                            <div class="profile-detail">
                                <span>Year level</span>
                                <strong>Year ${escapeHTML(student.yearLevel)}</strong>
                            </div>

                        </div>

                    </section>

                </main>
            </body>
            </html>
        `);

    } catch (error) {
        res.status(400).send('Invalid student ID');
    }

});


// ==========================================
// ESCAPE HTML
// ==========================================

function escapeHTML(value) {

    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);

}


// ==========================================
// 404 HANDLER
// ==========================================

app.use((req, res) => {

    res.status(404).json({
        message: "API endpoint not found"
    });

});


// ==========================================
// ERROR HANDLER
// ==========================================

app.use(errorHandler);


// ==========================================
// START SERVER
// ==========================================

const startServer = async () => {

    try {
        await connectDB();

        const PORT = process.env.PORT || 3000;

        app.listen(PORT, () => {
            console.log(
                `Server is running at port ${PORT}, http://localhost:${PORT}`
            );
        });

    } catch (error) {
        console.log(
            "Unable to start Application",
            error.message
        );

        process.exit(1);
    }

};

startServer();




// ==========================================
// MODULE 6
// EXPRESS MIDDLEWARE AND REST API
// ==========================================

// CREATE A REST API
// const express = require("express");
// const app = express();

// app.use(express.json());

// let students = [
//     {id: 1, Name: "John ", course: "Computer Science"},
//     {id: 2, Name: "Rene", course: "Engeneering"},
//     {id: 3, Name: "Bandong ", course: "BSIT"},
//     {id: 4, Name: "KEAN ", course: "BSIT"}
// ];

// let nextId = 3;


// READ: Retrieve all students
// app.get("/api/students", (req, res) => {
//     res.status(200).json(students)
// });


// READ: Retrieve one student
// app.get("/api/students/:id", (req,res) => {

//     const id = Number(req.params.id);

//     if(!Number.isInteger(id) || id <= 0 ){
//         return res.status(400).json({
//             message:"Invalid Student ID"
//         });
//     }

//     const student = students.find(s=>s.id===id);

//     if(!student){
//         return res.status(404).json({
//             message:"Student not found"
//         });
//     }

//     res.status(200).json(student);

//     // const student = students.find(function(s){
//     //     s,id===id
//     // });

// });


// CREATE: Add a new student
// app.post("/api/students", (req,res)=>{

//     const { Name, course } = req.body || {};

//     if(
//         typeof Name !== "string" ||
//         !Name.trim()||
//         typeof course !== "string" ||
//         !course.trim()
//     ){
//         return res.status(400).json({
//             message:"Name and Course are required!"
//         });
//     }

//     const newStudent = {
//         id: nextId++,
//         Name: Name.trim(),
//         course: course.trim()
//     };

//     students.push(newStudent);

//     res.status(201).json({
//         message: "Student added successfully!",
//         student: newStudent
//     });

// });


// UPDATE: Replace a student's data
// app.put("/api/students/:id",(req,res)=>{

//     const id = Number(req.params.id);

//     if(!Number.isInteger(id) || id <= 0){
//         return res.status(400).json({
//             message:"Invalid Student ID"
//         });
//     }

//     const {Name, course} = req.body || {};

//     if(
//         typeof Name !== "string" ||
//         !Name.trim()||
//         typeof course !== "string" ||
//         !course.trim()
//     ){
//         return res.status(400).json({
//             message:"Name and Course are required!"
//         });
//     }

//     const index = students.findIndex(s=>s.id === id);

//     if(index === -1){
//         return res.status(404).json({
//             message:"Student not found"
//         });
//     }

//     students[index] = {
//         id,
//         Name: Name.trim(),
//         course: course.trim()
//     };

//     res.status(200).json({
//         message: "Student updated successfully!",
//         student: students[index]
//     });

// });


// DELETE: Remove a student
// app.delete("/api/students/:id",(req,res)=>{

//     const id = Number(req.params.id);

//     if(!Number.isInteger(id) || id <= 0){
//         return res.status(400).json({
//             message:"Invalid Student ID"
//         });
//     }

//     const index = students.findIndex(s=>s.id === id);

//     if(index === -1){
//         return res.status(404).json({
//             message:"Student not found"
//         });
//     }

//     students.splice(index, 1);

//     res.status(204).json({
//         message: "Student deleted successfully!"
//     });

// });


// Handle Request to Unknown Endpoints
// app.use((req,res)=>{
//     res.status(404).json({
//         message:"Endpoint not found"
//     });
// });


// Start the server
// app.listen(3000, ()=>{
//     console.log("Server is running on http://localhost:3000");
// });




// ==========================================
// PREVIOUS ROUTING EXAMPLE
// ==========================================

// const express = require('express');
// const path = require('path');
// const app = express();
// const studentRoute = require('./routes/studentRoute');

// app.use('/student', studentRoute);
// app.use(express.static(path.join(__dirname, 'public')));

// const sendPage = (page) => (req, res) => {
//     res.sendFile(path.join(__dirname, 'public', page));
// };

// app.get('/', sendPage('index.html'));

// app.get('/home', sendPage('index.html'));

// app.get('/aboutUs', sendPage('aboutUs.html'));

// app.get('/contactUs', sendPage('contactUs.html'));

// app.get('/dashboard', sendPage('dashboard.html'));

// app.get('/students/:name/:course', (req,res) => {

//     const sname = req.params.name;
//     const scourse = req.params.course;

//     res.send(`Welcome ${sname} to the course: ${scourse}`);

// });

// app.use((req, res) => {
//     res.status(404).send('Page not found');
// });

// app.listen(3000, () => {
//     console.log('Server is running on http://localhost:3000');
// });
