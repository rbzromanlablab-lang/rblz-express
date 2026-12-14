
let teachers = [];
let teacherToDelete = null;
let currentPage = 1;
let pagination = { page: 1, totalPages: 1, total: 0, limit: 10 };
let searchTimeout;

async function logout() {
    try {
        await fetch('/api/auth/logout', {
            method: 'POST',
            credentials: 'same-origin'
        });
    } finally {
        window.location.href = '/login';
    }
}

const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
})[char]);

async function loadTeachers() {
    const table = document.getElementById('teacherTable');

    const params = new URLSearchParams({
        page: currentPage,
        limit: 10
    });

    const search = document.getElementById('teacherSearch').value.trim();
    const teacherId = document.getElementById('teacherIdSearch').value.trim();

    if (search) params.set('search', search);
    if (teacherId) params.set('id', teacherId);

    table.innerHTML = '<tr><td colspan="6">Loading teachers...</td></tr>';

    try {
        const response = await fetch(`/api/teachers?${params}`);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Failed to load teachers');
        }

        teachers = result.teachers;
        pagination = result.pagination;
        currentPage = pagination.page;

        document.getElementById('totalTeachers').textContent = pagination.total;
        document.getElementById('matchingTeachers').textContent = pagination.total;

        displayTeachers();
        updatePagination();

    } catch (error) {
        table.innerHTML = `<tr><td colspan="6">${escapeHTML(error.message)}</td></tr>`;
        document.getElementById('resultCount').textContent = 'Unable to load teachers';
    }
}

function displayTeachers() {
    const table = document.getElementById('teacherTable');

    if (!teachers.length) {
        table.innerHTML = '<tr><td colspan="6">No teachers found.</td></tr>';
    } else {
        table.innerHTML = teachers.map((teacher, index) => `
            <tr>
                <td>${(pagination.page - 1) * pagination.limit + index + 1}</td>
                <td>${escapeHTML(teacher.name)}</td>
                <td>${escapeHTML(teacher.email)}</td>
                <td>${escapeHTML(teacher.department)}</td>
                <td>${escapeHTML(teacher.specialization)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="edit-btn" type="button"
                            onclick="editTeacher('${teacher._id}')">
                            Edit
                        </button>

                        <button class="delete-btn" type="button"
                            onclick="deleteTeacher('${teacher._id}')">
                            Delete
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    const start = pagination.total
        ? (pagination.page - 1) * pagination.limit + 1
        : 0;

    const end = Math.min(
        pagination.page * pagination.limit,
        pagination.total
    );

    document.getElementById('resultCount').textContent =
        `Showing ${start}-${end} of ${pagination.total} teachers`;
}

function updatePagination() {
    document.getElementById('pageStatus').textContent =
        `Page ${pagination.page} of ${pagination.totalPages}`;

    document.getElementById('previousPage').disabled =
        !pagination.hasPreviousPage;

    document.getElementById('nextPage').disabled =
        !pagination.hasNextPage;
}

function openTeacherModal() {
    document.getElementById('teacherForm').reset();
    document.getElementById('teacherId').value = '';

    document.getElementById('teacherModalTitle').textContent = 'Add Teacher';
    document.getElementById('teacherModalIcon').textContent = '+';
    document.getElementById('saveTeacherButton').textContent = 'Save Teacher';

    document.getElementById('teacherModal').style.display = 'flex';
    document.getElementById('teacherName').focus();
}

function closeTeacherModal() {
    document.getElementById('teacherModal').style.display = 'none';
}

function editTeacher(id) {
    const teacher = teachers.find(item => item._id === id);

    if (!teacher) return;

    document.getElementById('teacherId').value = teacher._id;
    document.getElementById('teacherName').value = teacher.name;
    document.getElementById('teacherEmail').value = teacher.email;
    document.getElementById('teacherDepartment').value = teacher.department;
    document.getElementById('teacherSpecialization').value = teacher.specialization;

    document.getElementById('teacherModalTitle').textContent = 'Edit Teacher';
    document.getElementById('teacherModalIcon').textContent = '✎';
    document.getElementById('saveTeacherButton').textContent = 'Save Changes';

    document.getElementById('teacherModal').style.display = 'flex';
    document.getElementById('teacherName').focus();
}

document.getElementById('teacherForm').addEventListener('submit', async event => {
    event.preventDefault();

    const id = document.getElementById('teacherId').value;

    const data = {
        name: document.getElementById('teacherName').value.trim(),
        email: document.getElementById('teacherEmail').value.trim(),
        department: document.getElementById('teacherDepartment').value.trim(),
        specialization: document.getElementById('teacherSpecialization').value.trim()
    };

    try {
        const response = await fetch(
            id ? `/api/teachers/${id}` : '/api/teachers',
            {
                method: id ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Unable to save teacher');
        }

        closeTeacherModal();
        await loadTeachers();

    } catch (error) {
        alert(error.message);
    }
});

function deleteTeacher(id) {
    const teacher = teachers.find(item => item._id === id);

    teacherToDelete = id;

    document.getElementById('deleteTeacherMessage').innerHTML =
        `Are you sure you want to delete <strong>${escapeHTML(teacher?.name || 'this teacher')}</strong>? This action cannot be undone.`;

    document.getElementById('deleteTeacherModal').style.display = 'flex';
}

function closeDeleteTeacherModal() {
    teacherToDelete = null;
    document.getElementById('deleteTeacherModal').style.display = 'none';
}

document.getElementById('confirmDeleteTeacherButton').addEventListener('click', async () => {
    if (!teacherToDelete) return;

    const button = document.getElementById('confirmDeleteTeacherButton');
    button.disabled = true;

    try {
        const response = await fetch(`/api/teachers/${teacherToDelete}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Unable to delete teacher');
        }

        closeDeleteTeacherModal();
        await loadTeachers();

    } catch (error) {
        alert(error.message);
    } finally {
        button.disabled = false;
    }
});

function resetToFirstPageAndLoad() {
    currentPage = 1;
    loadTeachers();
}

// SEARCH BY TEACHER NAME OR EMAIL
document.getElementById('teacherSearch').addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(resetToFirstPageAndLoad, 300);
});

// SEARCH BY TEACHER ID
document.getElementById('teacherIdSearch').addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(resetToFirstPageAndLoad, 300);
});

// PREVIOUS PAGE
document.getElementById('previousPage').addEventListener('click', () => {
    if (pagination.hasPreviousPage) {
        currentPage -= 1;
        loadTeachers();
    }
});

// NEXT PAGE
document.getElementById('nextPage').addEventListener('click', () => {
    if (pagination.hasNextPage) {
        currentPage += 1;
        loadTeachers();
    }
});

// INITIAL LOAD
loadTeachers();
