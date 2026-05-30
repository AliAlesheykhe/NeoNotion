import { loadNotesFromStorage, saveNotesToStorage } from "./storage.js";
import { renderNotesList } from "./notesList.js";
import { toggleFormat, pinNote } from "./toolbar.js";
import { renderFolders } from "./folders/folderList.js";
import { openNoteId, setOpenNoteId, showMainPage } from "./main.js";
import { parseMarkdown } from './markdown.js';

// ---- Show the "write a note" form in main ----
export function showNoteForm(noteId = null, folderId = null, li = null) {
    let rawMarkdown = "";
    setOpenNoteId(noteId);

    const noteTemplate = document.getElementById("noteTemplate");
    const mainContent = document.getElementById("mainContent");


    mainContent.replaceChildren(
        noteTemplate.content.cloneNode(true)
    );

    const boldBtn = document.getElementById("boldBtn");
    const italicBtn = document.getElementById("italicBtn");
    const underlineBtn = document.getElementById("underlineBtn");
    const deleteNoteBtn = document.getElementById("deleteNoteBtn");
    const pinNoteBtn = document.getElementById("pinNoteBtn");

    const titleInput = document.getElementById("noteTitle");
    const bodyInput  = document.getElementById("noteBody");

    let savedSelection = null;

    function saveSelection() {
        const selection = window.getSelection();
        if (selection.rangeCount > 0) {
            savedSelection = selection.getRangeAt(0);
        }
    }

    function restoreSelection() {
        if (savedSelection) {
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(savedSelection);
        }
    }

    function setPin () {
        const notes = loadNotesFromStorage();
        let noteIndex = notes.findIndex(n => n.note_id === noteId);
        if (noteIndex != -1){
            pinNoteBtn.classList.toggle("active", notes[noteIndex].pinned);
        }
    }
    setPin();
    function autoSaveNote(fromToolbar=false) {

        const notes = loadNotesFromStorage();
        const title = titleInput.value.trim();
        //const body = bodyInput.innerHTML.trim();
        if (!fromToolbar)
            rawMarkdown = bodyInput.innerHTML.trim();

        if (!title && !rawMarkdown) return;

        let noteIndex = notes.findIndex(n => n.note_id === noteId);
        // ---- Editing existing note ----
        if (noteIndex !== -1) {

            notes[noteIndex].title = title;
            notes[noteIndex].body = rawMarkdown;
            notes[noteIndex].updatedAt = Date.now();
            notes[noteIndex].folderId = folderId ?? notes[noteIndex].folderId ?? null;
            notes[noteIndex].pinned = pinNoteBtn.classList.contains("active");

        } else {

            // ---- Creating new note ----
            const newNote = {
                note_id: "note_" + Date.now(),
                title: title,
                body: rawMarkdown,
                createdAt: Date.now(),
                updatedAt: Date.now(),
                folderId: folderId ?? null,
                pinned: pinNoteBtn.classList.contains("active")
            };

            notes.unshift(newNote);
            noteId = newNote.note_id;
            setOpenNoteId(noteId);
        }

        saveNotesToStorage(notes);
        renderNotesList(noteId);
    }

    let saveTimeout;

    function scheduleAutoSave(fromToolbar=false) {
        clearTimeout(saveTimeout);

        saveTimeout = setTimeout(() => {
            autoSaveNote(fromToolbar);
        }, 300);
    }

    titleInput.addEventListener("input", scheduleAutoSave);
    bodyInput.addEventListener("input", scheduleAutoSave);

    bodyInput.addEventListener("keyup", saveSelection);
    bodyInput.addEventListener("mouseup", saveSelection);


    const rRange = document.getElementById("rRange");
    const gRange = document.getElementById("gRange");
    const bRange = document.getElementById("bRange");

    const colorPreview = document.getElementById("colorPreview");

    let currentColor = "rgb(0, 0, 0)";
    let colorActive = false;

    function syncSlidersToColor(color) {

        const matches = color.match(/\d+/g);
        if (!matches) return;

        const [r, g, b] = matches;

        rRange.value = r;
        gRange.value = g;
        bRange.value = b;

        colorPreview.style.background = color;
    }

    function updateToolbar() {

        boldBtn.classList.toggle(
            "active",
            document.queryCommandState("bold")
        );

        italicBtn.classList.toggle(
            "active",
            document.queryCommandState("italic")
        );

        underlineBtn.classList.toggle(
            "active",
            document.queryCommandState("underline")
        );

        const color = document.queryCommandValue("foreColor");
        
        if (color) {
            colorActive = true;
            colorBtn.classList.add("active");
            colorBtn.style.background = color;
            currentColor = color;
            syncSlidersToColor(color);
        }
    }

    bodyInput.addEventListener("keyup", updateToolbar);
    bodyInput.addEventListener("mouseup", updateToolbar);

    boldBtn.addEventListener("click", () =>
        toggleFormat("bold", boldBtn, bodyInput, scheduleAutoSave)
    );

    italicBtn.addEventListener("click", () =>
        toggleFormat("italic", italicBtn, bodyInput, scheduleAutoSave)
    );

    underlineBtn.addEventListener("click", () =>
        toggleFormat("underline", underlineBtn, bodyInput, scheduleAutoSave)
    );
    pinNoteBtn.addEventListener("click", () => {
        bodyInput.focus();
        pinNote(pinNoteBtn, autoSaveNote);
    });

    boldBtn.addEventListener("mousedown", e => e.preventDefault());
    italicBtn.addEventListener("mousedown", e => e.preventDefault());
    underlineBtn.addEventListener("mousedown", e => e.preventDefault());
    pinNoteBtn.addEventListener("mousedown", e => e.preventDefault());
    

    deleteNoteBtn.addEventListener("click", (event, li) => {
        event.stopPropagation();

        const confirmDelete = confirm("Delete this note?");
        if (!confirmDelete) {
            bodyInput.innerHTML = rawMarkdown;
            return;
        }


        const notes = loadNotesFromStorage();
        const updatedNotes = notes.filter(n => n.note_id !== noteId);
    
        saveNotesToStorage(updatedNotes);
        renderNotesList();
        renderFolders();
        showMainPage();
    });

    const colorBtn = document.getElementById("colorBtn");
    const colorArrow = document.getElementById("colorArrow");
    const colorPicker = document.getElementById("colorPicker");

    colorBtn.addEventListener("mousedown", e => e.preventDefault());
    colorArrow.addEventListener("mousedown", e => e.preventDefault());

    function handleOutsideClick(e) {

        const tool = document.querySelector(".color-tool");

        if (tool && !tool.contains(e.target)) {
            colorPicker.classList.remove("show");
        }
    }

    document.addEventListener("click", handleOutsideClick);

    colorArrow.addEventListener("click", (e) => {
        e.stopPropagation();
        //saveSelection();
        bodyInput.focus();
        //restoreSelection();
        colorPicker.classList.toggle("show");
    });

    function updateColor() {
        const r = rRange.value;
        const g = gRange.value;
        const b = bRange.value;

        currentColor = `rgb(${r}, ${g}, ${b})`;
        colorPreview.style.background = currentColor;

        colorBtn.style.background = currentColor;

        restoreSelection();

        document.execCommand("styleWithCSS", false, true);
        document.execCommand("foreColor", false, currentColor);

        bodyInput.focus();

        saveSelection();
        autoSaveNote(true);  
    }

    rRange.addEventListener("input", updateColor);
    gRange.addEventListener("input", updateColor);
    bRange.addEventListener("input", updateColor);

    colorBtn.addEventListener("click", () => {

        colorActive = !colorActive;
        colorBtn.classList.toggle("active");

        bodyInput.focus();

        if (!savedSelection) {

            const range = document.createRange();
            range.selectNodeContents(bodyInput);
            range.collapse(false);

            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);

            savedSelection = range;
        }

        restoreSelection();

        document.execCommand("styleWithCSS", false, true);

        if (colorActive) {
            document.execCommand("foreColor", false, currentColor);
        } else {
            document.execCommand("foreColor", false, "black");
        }

        bodyInput.focus();
        saveSelection();

        scheduleAutoSave(true);
    });

    //previously:
    //bodyInput.addEventListener("focus", saveSelection);

    bodyInput.addEventListener("focus", (e) => {
        saveSelection();
        const toolbar = document.querySelector(".toolbar");
        if (e.relatedTarget && toolbar.contains(e.relatedTarget)) {
            return;
        }
        bodyInput.innerHTML = rawMarkdown;
    });

    bodyInput.addEventListener("blur", (e) => {
        // If focus is moving to inside the toolbar, don't parse markdown yet
        const toolbar = document.querySelector(".toolbar");
        if (e.relatedTarget && toolbar.contains(e.relatedTarget)) {
            return;
        }

        autoSaveNote();
        bodyInput.innerHTML = parseMarkdown(rawMarkdown);
    });


    // ---- Load note if editing ----
    if (noteId !== null) {

        const notes = loadNotesFromStorage();
        const note = notes.find(n => n.note_id === noteId);

        if (note) {
            titleInput.value = note.title;
            rawMarkdown = note.body;
            bodyInput.innerHTML = parseMarkdown(rawMarkdown);
            //previously:
            //bodyInput.innerHTML = note.body

            updateToolbar();
        }
    }
}