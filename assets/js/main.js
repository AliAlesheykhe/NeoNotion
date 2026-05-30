import { showNoteForm } from "./editor.js";
import { renderNotesList } from "./notesList.js";
import { loadNotesFromStorage } from "./storage.js";
import { initSettings } from './settings.js';

import { createFolder, moveNoteToFolder } from "./folders/folderManager.js";
import { renderFolders } from "./folders/folderList.js";
import { initSearch } from "./search.js";

let activeFolderId = null;
export let openNoteId = null;

//getter and setter for openNoteId
export function setOpenNoteId(noteId) {
    openNoteId = noteId;
}
// ---- Open a new note inside a folder ----
export function openNewNoteInFolder(folderId) {
    activeFolderId = folderId;
    showNoteForm(null, folderId);
}

// ---- Show notes that belong to a folder ----
export function showFolderNotes(folderId) {

    activeFolderId = folderId;

    const mainContent = document.getElementById("mainContent");

    const notes = loadNotesFromStorage().filter(
        note => note.folderId === folderId
    );

    mainContent.innerHTML = "";

    const title = document.createElement("h2");
    title.textContent = "Folder Notes";

    mainContent.appendChild(title);

    const list = document.createElement("div");
    list.id = "folderNotesContainer";

    if (notes.length === 0) {

        list.innerHTML = "<p>No notes in this folder yet.</p>";

    } else {

        notes.forEach((note) => {

            const item = document.createElement("div");
            item.className = "folder-note-item";

            item.textContent =
                note.title || "Untitled note";

            item.addEventListener("click", () => {

                showNoteForm(
                    note.note_id,
                    folderId
                );

            });

            list.appendChild(item);
        });
    }

    mainContent.appendChild(list);
}

document.addEventListener('DOMContentLoaded', () => {
    initSettings();
        initSearch(
        loadNotesFromStorage,
        (selectedNote) => showNoteForm(selectedNote.note_id, selectedNote.folderId) // A function to handle clicking a result
    );

    const newNoteBtn = document.getElementById('newNoteBtn');
    const notesToggle = document.getElementById('notesToggle');
    const notesList = document.getElementById('notesList');
    const foldersToggle = document.getElementById('foldersToggle');
    const foldersList = document.getElementById('foldersList');
    const newFolderBtn = document.getElementById('newFolderBtn');
    const folderInputContainer = document.getElementById('folderInputContainer');
    const folderNameInput = document.getElementById('folderNameInput');
    const createFolderConfirm = document.getElementById('createFolderConfirm');

    // --- UPDATED DROPDOWN LOGIC ---
    if (notesList) {
        notesList.classList.add('dropdown-list');
    }
    
    if (foldersList) {
        foldersList.classList.add('dropdown-list');
    }

    notesToggle.addEventListener('click', () => {
        const isOpen = notesList.classList.toggle('open');
        notesToggle.textContent = isOpen ? 'یادداشت ها ▲' : 'یادداشت ها ▼';
    });

    // --- Add Drop Zone Listeners ---
    notesToggle.addEventListener('dragover', (e) => {
        e.preventDefault(); // Required to allow dropping
        notesToggle.style.backgroundColor = '#374151'; // visual feedback
    });

    notesToggle.addEventListener('dragleave', () => {
        notesToggle.style.backgroundColor = ''; //Reset style
    });

    notesToggle.addEventListener('drop', (e) => {
        e.preventDefault();
        notesToggle.style.backgroundColor = '';

        const noteId = e.dataTransfer.getData('text/plain');
        moveNoteToFolder(noteId, null);
        renderFolders();
        renderNotesList();
    });
    

    foldersToggle.addEventListener('click', () => {
        const isOpen = foldersList.classList.toggle('open');
        foldersToggle.textContent = isOpen ? 'پوشه ها ▲' : 'پوشه ها ▼';
    });

    // --- (The rest of your code remains the same) ---

    newNoteBtn.addEventListener('click', () => {
        showNoteForm(); // Create a new note with no folder
    });

    newFolderBtn.addEventListener('click', () => {
        const isHidden = folderInputContainer.classList.toggle('hidden');
        if (!isHidden) {
            folderNameInput.focus();
        }
    });

    createFolderConfirm.addEventListener('click', () => {
        const name = folderNameInput.value.trim();
        if (name) {
            const success = createFolder(name);
            if (success) {
                folderNameInput.value = '';
                folderInputContainer.classList.add('hidden');
                renderFolders();
            } else {
                // You could add some user feedback here, e.g., alert('Folder already exists.');
                console.warn("Folder with that name might already exist.");
            }
        }
    });

    // Initial render of lists on page load
    renderNotesList();
    renderFolders();
});

export function showMainPage() {
    const mainContent = document.getElementById("mainContent");
    mainContent.innerHTML = `
        <h1>بخش اصلی</h1>
        <p>به نئونوشن خوش آمدید!</p>
    `;
}
