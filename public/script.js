
let students = [];
let studentToDelete = null;

async function logout() {
    try {
        await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    } finally {
        window.location.href = '/login';
    }
}

function updateURL(path) {
    history.pushState({}, '', path);
}

// LOAD STUDENTS FROM MONGODB
async function loadStudents() {
    const table = document.getElementById('studentTable');

    try {
        table.innerHTML = `
            <tr>
                <td colspan="6">Loading students...</td>
            </tr>
        `;

        const response = await fetch('/api/students');

        if (!response.ok) {
            throw new Error('Failed to load students');
        }

        students = await response.json();

        if (!Array.isArray(students)) {
            throw new Error('Invalid student data');
        }

        document.getElementById('totalStudents').textContent =
            students.length;

        document.getElementById('bsitStudents').textContent =
            students.filter(s => s.course === 'BSIT').length;

        filterStudents();

    } catch (error) {
        console.error('Loading Error:', error);

        table.innerHTML = `
            <tr>
                <td colspan="6">${escapeHTML(error.message)}</td>
            </tr>
        `;
    }
}

// OPEN ADD MODAL
function openModal() {
    updateURL('/api/students');
    document.getElementById('studentForm').reset();
    document.getElementById('studentId').value = '';
    document.getElementById('modalTitle').textContent = 'Add Student';
    document.getElementById('studentModalIcon').textContent = '+';
    document.getElementById('saveStudentButton').textContent = 'Save Student';
    document.getElementById('studentModal').style.display = 'flex';
    document.getElementById('name').focus();
}

// CLOSE MODAL
function closeModal() {
    document.getElementById('studentModal').style.display = 'none';
}

// EDIT STUDENT
function editStudent(id) {

    updateURL(`/api/students/${id}`);
    
    const student = students.find(s => s._id === id);

    if (!student) return;

    document.getElementById('studentId').value = student._id;
    document.getElementById('name').value = student.name;
    document.getElementById('email').value = student.email;
    document.getElementById('course').value = student.course;
    document.getElementById('yearLevel').value = student.yearLevel;

    document.getElementById('modalTitle').textContent = 'Edit Student';
    document.getElementById('studentModalIcon').textContent = '✎';
    document.getElementById('saveStudentButton').textContent = 'Save Changes';
    document.getElementById('studentModal').style.display = 'flex';
    document.getElementById('name').focus();
}

// SAVE STUDENT (CREATE AND UPDATE)
document.getElementById('studentForm').addEventListener('submit',
async function(e) {
    e.preventDefault();

    const id = document.getElementById('studentId').value;

    const data = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        course: document.getElementById('course').value,
        yearLevel: Number(document.getElementById('yearLevel').value)
    };

    try {
        if (id) {
            updateURL(`/api/students/${id}`);
        }

        const response = await fetch(
            id ? `/api/students/${id}` : '/api/students',
            {
                method: id ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            }
        );

        const result = await response.json();

        if (!response.ok) throw new Error(result.message);

        alert(id ? 'Student updated!' : 'Student added!');

        closeModal();
        await loadStudents();

    } catch (error) {
        alert(error.message);
    }
});

// DELETE STUDENT
function deleteStudent(id) {
    const student = students.find(s => s._id === id);
    studentToDelete = id;

    const name = student ? escapeHTML(student.name) : 'this student';
    document.getElementById('deleteModalMessage').innerHTML =
        `Are you sure you want to delete <strong>${name}</strong>? This action cannot be undone.`;
    document.getElementById('deleteModal').style.display = 'flex';
    document.getElementById('confirmDeleteButton').focus();
}

function closeDeleteModal() {
    studentToDelete = null;
    document.getElementById('deleteModal').style.display = 'none';
}

async function confirmDeleteStudent() {
    const id = studentToDelete;
    if (!id) return;

    updateURL(`/api/students/${id}`);
    const deleteButton = document.getElementById('confirmDeleteButton');
    deleteButton.disabled = true;
    deleteButton.textContent = 'Deleting...';

    try {
        const response = await fetch(`/api/students/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (!response.ok) throw new Error(result.message);

        closeDeleteModal();
        alert(result.message);
        await loadStudents();

    } catch (error) {
        alert(error.message);
    } finally {
        deleteButton.disabled = false;
        deleteButton.textContent = 'Delete student';
    }
}

document.getElementById('confirmDeleteButton')
    .addEventListener('click', confirmDeleteStudent);

// DISPLAY STUDENTS
function displayStudents(data) {
    const table = document.getElementById('studentTable');

    table.innerHTML = '';

    if (data.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="6">No students found.</td>
            </tr>
        `;
    }

    data.forEach((student, index) => {
        table.innerHTML += `
            <tr>
                <td>${index + 1}</td>

                <td>
                    <a href="/student/${encodeURIComponent(student._id)}">
                        ${escapeHTML(student.name)}
                    </a>
                </td>

                <td>${escapeHTML(student.email)}</td>
                <td>${escapeHTML(student.course)}</td>
                <td>${escapeHTML(student.yearLevel)}</td>

                <td>
                    <div class="action-buttons">
                        <button class="edit-btn" onclick="editStudent('${student._id}')">
                            Edit
                        </button>

                        <button class="delete-btn" onclick="deleteStudent('${student._id}')">
                            Delete
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });

    document.getElementById('resultCount').textContent =
        `Showing ${data.length} students`;
}

// ESCAPE HTML
function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}

// SEARCH AND FILTER
function filterStudents() {
    const search = document.getElementById('search')
        .value.toLowerCase();

    const course = document.getElementById('courseFilter').value;

    const filtered = students.filter(student => {
        const name = (student.name || '').toLowerCase();
        const email = (student.email || '').toLowerCase();
        const id = String(student._id || '').toLowerCase();

        return (
            (name.includes(search) || email.includes(search) || id.includes(search)) &&
            (course === '' || student.course === course)
        );
    });

    displayStudents(filtered);
}

// SEARCH EVENT
document.getElementById('search')
    .addEventListener('input', filterStudents);

// COURSE FILTER EVENT
document.getElementById('courseFilter')
    .addEventListener('change', filterStudents);

// INITIAL LOAD
loadStudents();
