import { showNoteForm } from "./editor.js";
import { loadNotesFromStorage, saveNotesToStorage } from "./storage.js";
import { showMainPage } from "./main.js";

// ---- Render the notes dropdown list ----
export function renderNotesList(activeNoteId = null) {
    const notesList = document.getElementById("notesList");

    const allNotes = loadNotesFromStorage()
    const unpinnedNotes = allNotes.filter(note => !note.folderId && !note.pinned);
    const pinnedNotes = allNotes.filter(note => note.pinned);

    notesList.innerHTML = "";
    pinnedNotes.forEach(note => {
        const noteItem = document.createElement("li");
        noteItem.className = "note-item";
        noteItem.classList.add("pinned");

        //pin sign
        const pinSign = document.createElement("span");
        pinSign.className = "pin-note";
        pinSign.innerHTML = "📌";

        // Note title
        const title = document.createElement("span");
        title.className = "note-title";
        title.textContent = note.title || "Untitled note";

        // Active state
        if (activeNoteId === note.note_id) {
            noteItem.classList.add("active");
        }

        noteItem.setAttribute('draggable', true);
        noteItem.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', note.note_id);
        });

        // Click note → edit
        noteItem.addEventListener("click", () => {

            document.querySelectorAll(".note-item").forEach(item => {
                item.classList.remove("active");
            });

            noteItem.classList.add("active");

            showNoteForm(note.note_id, note.folderId);
        });

        noteItem.appendChild(pinSign);
        noteItem.appendChild(title);
        notesList.appendChild(noteItem);

    });

    unpinnedNotes.forEach(note => {
        const noteItem = document.createElement("li");
        noteItem.className = "note-item";
        
        // Note title
        const title = document.createElement("span");
        title.className = "note-title";
        title.textContent = note.title || "Untitled note";

        // Active state
        if (activeNoteId === note.note_id) {
            noteItem.classList.add("active");
        }

        noteItem.setAttribute('draggable', true);
        noteItem.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', note.note_id);
        });

        // Click note → edit
        noteItem.addEventListener("click", () => {

            document.querySelectorAll(".note-item").forEach(item => {
                item.classList.remove("active");
            });

            noteItem.classList.add("active");

            showNoteForm(note.note_id, note.folderId);
        });

        noteItem.appendChild(title);
        notesList.appendChild(noteItem);
    });
}
