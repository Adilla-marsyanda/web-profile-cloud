// ================= STORAGE =================
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let notes = JSON.parse(localStorage.getItem("notes")) || [];
let history = JSON.parse(localStorage.getItem("history")) || [];

// ================= HISTORY =================
function addHistory(text) {
    const time = new Date().toLocaleString();
    history.unshift(`${time} - ${text}`);
    localStorage.setItem("history", JSON.stringify(history));
    renderHistory();
}

function renderHistory() {
    const list = document.getElementById("historyList");
    list.innerHTML = "";
    history.forEach(item => {
        const li = document.createElement("li");
        li.textContent = item;
        list.appendChild(li);
    });
}

// ================= TASK =================
function renderTasks() {
    const list = document.getElementById("taskList");
    list.innerHTML = "";

    tasks.forEach((task, index) => {
        const li = document.createElement("li");
        li.innerHTML = `
            <strong>${task.name}</strong> - ${task.date}
            <br>
            <button onclick="editTask(${index})">Edit</button>
        `;
        list.appendChild(li);
    });
}

function addTask() {
    const name = document.getElementById("taskName").value;
    const date = document.getElementById("taskDate").value;
    if (!name || !date) return;

    tasks.push({ name, date });
    localStorage.setItem("tasks", JSON.stringify(tasks));

    addHistory(`Menambahkan tugas: ${name}`);
    renderTasks();

    taskName.value = "";
    taskDate.value = "";
}

function editTask(index) {
    const newName = prompt("Edit nama tugas:", tasks[index].name);
    const newDate = prompt("Edit tanggal:", tasks[index].date);

    if (newName && newDate) {
        tasks[index] = { name: newName, date: newDate };
        localStorage.setItem("tasks", JSON.stringify(tasks));

        addHistory(`Mengedit tugas: ${newName}`);
        renderTasks();
    }
}

// ================= NOTES =================
function renderNotes() {
    const list = document.getElementById("noteList");
    list.innerHTML = "";

    notes.forEach((note, index) => {
        const div = document.createElement("div");
        div.className = "note-item";
        div.innerHTML = `
            ${note}
            <br>
            <button onclick="editNote(${index})">Edit</button>
        `;
        list.appendChild(div);
    });
}

function saveNote() {
    const text = noteInput.value;
    if (!text) return;

    notes.push(text);
    localStorage.setItem("notes", JSON.stringify(notes));

    addHistory("Menambahkan catatan");
    renderNotes();
    noteInput.value = "";
}

function editNote(index) {
    const newText = prompt("Edit catatan:", notes[index]);
    if (newText) {
        notes[index] = newText;
        localStorage.setItem("notes", JSON.stringify(notes));

        addHistory("Mengedit catatan");
        renderNotes();
    }
}

// ================= LOAD =================
renderTasks();
renderNotes();
renderHistory();
