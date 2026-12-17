const form = document.getElementById('studentForm');
const rows = document.getElementById('studentRows');
const search = document.getElementById('search');
const totalCount = document.getElementById('totalCount');
const editId = document.getElementById('editId');
const formTitle = document.getElementById('formTitle');
const saveButton = document.getElementById('saveButton');
const cancelButton = document.getElementById('cancelButton');

let students = JSON.parse(localStorage.getItem('students') || '[]');

function saveData() {
  localStorage.setItem('students', JSON.stringify(students));
}

function renderStudents() {
  const term = search.value.trim().toLowerCase();
  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(term) || s.roll.toLowerCase().includes(term)
  );
  totalCount.textContent = students.length;
  if (!filtered.length) {
    rows.innerHTML = `<tr><td colspan="6" class="empty">${students.length ? 'No matching students found.' : 'No student records yet. Add a student above.'}</td></tr>`;
    return;
  }
  rows.innerHTML = filtered.map((s, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${escapeHTML(s.name)}</td>
      <td>${escapeHTML(s.roll)}</td>
      <td>${escapeHTML(s.email)}</td>
      <td>${escapeHTML(s.course)}</td>
      <td>
        <button class="edit" onclick="editStudent('${s.id}')">Edit</button>
        <button class="delete" onclick="deleteStudent('${s.id}')">Delete</button>
      </td>
    </tr>`).join('');
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  }[ch]));
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const student = {
    id: editId.value || String(Date.now()),
    name: document.getElementById('name').value.trim(),
    roll: document.getElementById('roll').value.trim(),
    email: document.getElementById('email').value.trim(),
    course: document.getElementById('course').value.trim()
  };
  const duplicate = students.some(s => s.roll.toLowerCase() === student.roll.toLowerCase() && s.id !== student.id);
  if (duplicate) {
    alert('This roll number already exists. Please enter a unique roll number.');
    return;
  }
  if (editId.value) {
    students = students.map(s => s.id === editId.value ? student : s);
  } else {
    students.push(student);
  }
  saveData();
  resetForm();
  renderStudents();
});

function editStudent(id) {
  const s = students.find(item => item.id === id);
  if (!s) return;
  editId.value = s.id;
  document.getElementById('name').value = s.name;
  document.getElementById('roll').value = s.roll;
  document.getElementById('email').value = s.email;
  document.getElementById('course').value = s.course;
  formTitle.textContent = 'Update Student';
  saveButton.textContent = 'Update Student';
  cancelButton.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteStudent(id) {
  if (!confirm('Are you sure you want to delete this student?')) return;
  students = students.filter(s => s.id !== id);
  saveData();
  if (editId.value === id) resetForm();
  renderStudents();
}

function resetForm() {
  form.reset();
  editId.value = '';
  formTitle.textContent = 'Add Student';
  saveButton.textContent = 'Add Student';
  cancelButton.classList.add('hidden');
}

cancelButton.addEventListener('click', resetForm);
search.addEventListener('input', renderStudents);
renderStudents();
