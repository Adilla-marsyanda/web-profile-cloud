// ================= FIREBASE =================
import {
  getStorage,
  ref,
  uploadBytes
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// CONFIG (ISI DARI FIREBASE KAMU)
const firebaseConfig = {
  apiKey: "AIzaSyByCR8Hwo6FJjAnb82TOYm28gnftYfayBY",
  authDomain: "profil-adilla-cloud.firebaseapp.com",
  projectId: "profil-adilla-cloud",
  storageBucket: "profil-adilla-cloud.firebasestorage.app",
  messagingSenderId: "396535314400",
  appId: "1:396535314400:web:ae49bdf4eb982dac71dd85"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

const taskName = document.getElementById("taskName");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskDate = document.getElementById("taskDate");
addTaskBtn.addEventListener("click", addTask);

const noteInput = document.getElementById("noteInput");

// ================= COLLECTION =================
const taskRef = collection(db, "tasks");
const noteRef = collection(db, "notes");
const historyRef = collection(db, "history");

// ================= HISTORY =================
async function addHistory(text) {
    await addDoc(historyRef, {
        text,
        time: serverTimestamp()
    });
}

onSnapshot(historyRef, snapshot => {
    const list = document.getElementById("historyList");
    list.innerHTML = "";
    snapshot.docs.forEach(doc => {
        const li = document.createElement("li");
        li.textContent = doc.data().text;
        list.appendChild(li);
    });
});

// ================= TASK =================
async function addTask() {
    const name = taskName.value;
    const date = taskDate.value;
    if (!name || !date) return;

    await addDoc(taskRef, { name, date });
    addHistory(`Menambahkan tugas: ${name}`);

    taskName.value = "";
    taskDate.value = "";
}

onSnapshot(taskRef, snapshot => {
    const list = document.getElementById("taskList");
    list.innerHTML = "";
    snapshot.docs.forEach((docu, index) => {
        const t = docu.data();
        const li = document.createElement("li");
        li.innerHTML = `
            <strong>${t.name}</strong> - ${t.date}
            <br>
            <button onclick="editTask('${docu.id}', '${t.name}', '${t.date}')">Edit</button>
        `;
        list.appendChild(li);
    });
});

async function editTask(id, name, date) {
    const newName = prompt("Edit nama tugas:", name);
    const newDate = prompt("Edit tanggal:", date);

    if (newName && newDate) {
        await updateDoc(doc(db, "tasks", id), {
            name: newName,
            date: newDate
        });
        addHistory(`Mengedit tugas: ${newName}`);
    }
}

// ================= NOTES =================
async function saveNote() {
    if (!noteInput.value) return;

    await addDoc(noteRef, { text: noteInput.value });
    addHistory("Menambahkan catatan");
    noteInput.value = "";
}

onSnapshot(noteRef, snapshot => {
    const list = document.getElementById("noteList");
    list.innerHTML = "";
    snapshot.docs.forEach(docu => {
        const div = document.createElement("div");
        div.className = "note-item";
        div.textContent = docu.data().text;
        list.appendChild(div);
    });
});

window.addTask = addTask;
window.editTask = editTask;
window.saveNote = saveNote;

// ================= UPLOAD LAPORAN =================
async function uploadFile() {
    const file = document.getElementById("fileInput").files[0];
    const note = document.getElementById("revisionNote").value;

    if (!file) {
        alert("Pilih file dulu");
        return;
    }

    const version = Date.now(); // versi otomatis
    const filePath = `files/laporan-magang/v${version}-${file.name}`;

    const storageRef = ref(storage, filePath);

    // upload ke Firebase Storage
    await uploadBytes(storageRef, file);

    // simpan metadata ke Firestore
    await addDoc(collection(db, "documents"), {
        title: "Laporan Magang",
        version: version,
        note: note,
        status: "revisi",
        filePath: filePath,
        createdAt: serverTimestamp()
    });

    addHistory("Upload versi laporan magang");

    document.getElementById("fileInput").value = "";
    document.getElementById("revisionNote").value = "";

    alert("✅ File berhasil diupload ke cloud");
}

// supaya bisa dipanggil dari HTML
window.uploadFile = uploadFile;


