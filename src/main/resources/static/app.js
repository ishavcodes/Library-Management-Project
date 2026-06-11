const API = 'http://localhost:8080/api';
let deleteType = null;
let deleteId = null;
let allBooks = [];
let allMembers = [];

// =================== NAVIGATION ===================
function showPage(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
    document.getElementById('page-' + page).classList.remove('hidden');
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

    if (page === 'dashboard') loadDashboard();
    if (page === 'books') loadBooks();
    if (page === 'members') loadMembers();
    if (page === 'issued') loadIssued();
    if (page === 'overdue') loadOverdue();
    if (page === 'issue-book') loadIssueForm();
}

// =================== DASHBOARD ===================
async function loadDashboard() {
    try {
        const res = await fetch(`${API}/dashboard`);
        const data = await res.json();
        document.getElementById('stat-books').textContent = data.totalBooks;
        document.getElementById('stat-members').textContent = data.totalMembers;
        document.getElementById('stat-issued').textContent = data.totalIssued;
        document.getElementById('stat-overdue').textContent = data.totalOverdue;
        loadDashboardIssued();
    } catch (e) {
        console.error('Dashboard error:', e);
    }
}

async function loadDashboardIssued() {
    const res = await fetch(`${API}/issued`);
    const issued = await res.json();
    const tbody = document.getElementById('dashboard-issued-body');
    if (issued.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading">No books issued yet.</td></tr>';
        return;
    }
    const today = new Date();
    tbody.innerHTML = issued.slice(0, 10).map((i, idx) => {
        const due = new Date(i.dueDate);
        const isOverdue = due < today;
        const status = isOverdue
            ? '<span class="badge badge-red">OVERDUE</span>'
            : '<span class="badge badge-blue">ISSUED</span>';
        return `<tr class="${isOverdue ? 'overdue-row' : ''}">
            <td>${idx + 1}</td>
            <td>${i.book.title}</td>
            <td>${i.member.name}</td>
            <td>${i.issueDate}</td>
            <td>${i.dueDate}</td>
            <td>${status}</td>
            <td><button class="btn btn-sm btn-orange" onclick="returnBook(${i.id})">Return</button></td>
        </tr>`;
    }).join('');
}

// =================== BOOKS ===================
async function loadBooks() {
    const res = await fetch(`${API}/books`);
    allBooks = await res.json();
    renderBooks(allBooks);
}

function renderBooks(books) {
    const tbody = document.getElementById('books-body');
    if (books.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="loading">No books yet. Add one!</td></tr>';
        return;
    }
    tbody.innerHTML = books.map((b, i) => `
        <tr>
            <td>${i + 1}</td>
            <td><strong>${b.title}</strong></td>
            <td>${b.author}</td>
            <td><span class="badge badge-blue">${b.category}</span></td>
            <td>${b.isbn}</td>
            <td>${b.totalCopies}</td>
            <td>
                <span class="badge ${b.availableCopies > 0 ? 'badge-green' : 'badge-red'}">
                    ${b.availableCopies}
                </span>
            </td>
            <td>
                <button class="btn btn-sm btn-blue" onclick="editBook(${b.id})">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deleteRecord('book', ${b.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

async function searchBooks() {
    const q = document.getElementById('book-search').value.toLowerCase();
    const filtered = allBooks.filter(b =>
        b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q));
    renderBooks(filtered);
}

function saveBook() {
    const id = document.getElementById('edit-book-id').value;
    const book = {
        title: document.getElementById('book-title').value.trim(),
        author: document.getElementById('book-author').value.trim(),
        isbn: document.getElementById('book-isbn').value.trim(),
        category: document.getElementById('book-category').value.trim(),
        totalCopies: parseInt(document.getElementById('book-copies').value)
    };
    if (!book.title || !book.author || !book.isbn || !book.category || !book.totalCopies) {
        alert('Please fill all fields!');
        return;
    }
    const url = id ? `${API}/books/${id}` : `${API}/books`;
    const method = id ? 'PUT' : 'POST';
    fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(book)
    }).then(() => {
        alert(id ? 'Book updated!' : 'Book added!');
        clearBookForm();
        showPage('books');
    }).catch(() => alert('Error saving book!'));
}

function editBook(id) {
    fetch(`${API}/books/${id}`)
        .then(r => r.json())
        .then(b => {
            document.getElementById('edit-book-id').value = b.id;
            document.getElementById('book-title').value = b.title;
            document.getElementById('book-author').value = b.author;
            document.getElementById('book-isbn').value = b.isbn;
            document.getElementById('book-category').value = b.category;
            document.getElementById('book-copies').value = b.totalCopies;
            document.getElementById('book-form-title').textContent = 'Edit Book';
            showPage('add-book');
        });
}

function clearBookForm() {
    document.getElementById('edit-book-id').value = '';
    document.getElementById('book-title').value = '';
    document.getElementById('book-author').value = '';
    document.getElementById('book-isbn').value = '';
    document.getElementById('book-category').value = '';
    document.getElementById('book-copies').value = '';
    document.getElementById('book-form-title').textContent = 'Add New Book';
}

// =================== MEMBERS ===================
async function loadMembers() {
    const res = await fetch(`${API}/members`);
    allMembers = await res.json();
    renderMembers(allMembers);
}

function renderMembers(members) {
    const tbody = document.getElementById('members-body');
    if (members.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="loading">No members yet!</td></tr>';
        return;
    }
    tbody.innerHTML = members.map((m, i) => `
        <tr>
            <td>${i + 1}</td>
            <td><strong>${m.name}</strong></td>
            <td>${m.email}</td>
            <td>${m.phone}</td>
            <td><span class="badge badge-green">${m.membershipId}</span></td>
            <td>
                <button class="btn btn-sm btn-blue" onclick="editMember(${m.id})">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deleteRecord('member', ${m.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

function searchMembers() {
    const q = document.getElementById('member-search').value.toLowerCase();
    const filtered = allMembers.filter(m => m.name.toLowerCase().includes(q));
    renderMembers(filtered);
}

function saveMember() {
    const id = document.getElementById('edit-member-id').value;
    const member = {
        name: document.getElementById('member-name').value.trim(),
        email: document.getElementById('member-email').value.trim(),
        phone: document.getElementById('member-phone').value.trim(),
        membershipId: document.getElementById('member-mid').value.trim()
    };
    if (!member.name || !member.email || !member.phone || !member.membershipId) {
        alert('Please fill all fields!');
        return;
    }
    const url = id ? `${API}/members/${id}` : `${API}/members`;
    const method = id ? 'PUT' : 'POST';
    fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(member)
    }).then(() => {
        alert(id ? 'Member updated!' : 'Member added!');
        clearMemberForm();
        showPage('members');
    }).catch(() => alert('Error saving member!'));
}

function editMember(id) {
    fetch(`${API}/members/${id}`)
        .then(r => r.json())
        .then(m => {
            document.getElementById('edit-member-id').value = m.id;
            document.getElementById('member-name').value = m.name;
            document.getElementById('member-email').value = m.email;
            document.getElementById('member-phone').value = m.phone;
            document.getElementById('member-mid').value = m.membershipId;
            document.getElementById('member-form-title').textContent = 'Edit Member';
            showPage('add-member');
        });
}

function clearMemberForm() {
    document.getElementById('edit-member-id').value = '';
    document.getElementById('member-name').value = '';
    document.getElementById('member-email').value = '';
    document.getElementById('member-phone').value = '';
    document.getElementById('member-mid').value = '';
    document.getElementById('member-form-title').textContent = 'Add New Member';
}

// =================== ISSUED ===================
async function loadIssued() {
    const res = await fetch(`${API}/issued`);
    const issued = await res.json();
    const tbody = document.getElementById('issued-body');
    const today = new Date();
    if (issued.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading">No books issued.</td></tr>';
        return;
    }
    tbody.innerHTML = issued.map((i, idx) => {
        const due = new Date(i.dueDate);
        const isOverdue = due < today;
        const status = isOverdue
            ? '<span class="badge badge-red">OVERDUE</span>'
            : '<span class="badge badge-blue">ISSUED</span>';
        return `<tr class="${isOverdue ? 'overdue-row' : ''}">
            <td>${idx + 1}</td>
            <td>${i.book.title}</td>
            <td>${i.member.name}</td>
            <td>${i.issueDate}</td>
            <td>${i.dueDate}</td>
            <td>${status}</td>
            <td><button class="btn btn-sm btn-orange" onclick="returnBook(${i.id})">Return</button></td>
        </tr>`;
    }).join('');
}

// =================== OVERDUE ===================
async function loadOverdue() {
    const res = await fetch(`${API}/overdue`);
    const overdue = await res.json();
    const tbody = document.getElementById('overdue-body');
    if (overdue.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="loading">No overdue books! 🎉</td></tr>';
        return;
    }
    const today = new Date();
    tbody.innerHTML = overdue.map((i, idx) => {
        const due = new Date(i.dueDate);
        const daysLate = Math.floor((today - due) / (1000 * 60 * 60 * 24));
        return `<tr class="overdue-row">
            <td>${idx + 1}</td>
            <td>${i.book.title}</td>
            <td>${i.member.name}</td>
            <td>${i.dueDate}</td>
            <td><span class="badge badge-red">${daysLate} days</span></td>
            <td><button class="btn btn-sm btn-orange" onclick="returnBook(${i.id})">Return Now</button></td>
        </tr>`;
    }).join('');
}

// =================== ISSUE BOOK ===================
async function loadIssueForm() {
    const bRes = await fetch(`${API}/books`);
    const books = await bRes.json();
    const mRes = await fetch(`${API}/members`);
    const members = await mRes.json();

    const bookSelect = document.getElementById('issue-book-id');
    bookSelect.innerHTML = '<option value="">-- Select Book --</option>' +
        books.filter(b => b.availableCopies > 0)
             .map(b => `<option value="${b.id}">${b.title} (Available: ${b.availableCopies})</option>`)
             .join('');

    const memberSelect = document.getElementById('issue-member-id');
    memberSelect.innerHTML = '<option value="">-- Select Member --</option>' +
        members.map(m => `<option value="${m.id}">${m.name} (${m.membershipId})</option>`).join('');

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 14);
    document.getElementById('issue-due-date').value = tomorrow.toISOString().split('T')[0];
}

function issueBook() {
    const bookId = document.getElementById('issue-book-id').value;
    const memberId = document.getElementById('issue-member-id').value;
    const dueDate = document.getElementById('issue-due-date').value;
    if (!bookId || !memberId || !dueDate) {
        alert('Please fill all fields!');
        return;
    }
    fetch(`${API}/issue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId, memberId, dueDate })
    }).then(() => {
        alert('Book issued successfully!');
        showPage('issued');
    }).catch(() => alert('Error issuing book!'));
}

function returnBook(id) {
    if (!confirm('Return this book?')) return;
    fetch(`${API}/return/${id}`, { method: 'PUT' })
        .then(() => {
            alert('Book returned successfully!');
            loadDashboard();
        }).catch(() => alert('Error returning book!'));
}

// =================== DELETE ===================
function deleteRecord(type, id) {
    deleteType = type;
    deleteId = id;
    document.getElementById('delete-modal').classList.remove('hidden');
}

function confirmDelete() {
    const url = deleteType === 'book'
        ? `${API}/books/${deleteId}`
        : `${API}/members/${deleteId}`;
    fetch(url, { method: 'DELETE' })
        .then(() => {
            alert('Deleted successfully!');
            closeModal();
            if (deleteType === 'book') loadBooks();
            else loadMembers();
        }).catch(() => alert('Error deleting!'));
}

function closeModal() {
    document.getElementById('delete-modal').classList.add('hidden');
    deleteType = null;
    deleteId = null;
}

// =================== INIT ===================
window.onload = function () {
    loadDashboard();
};