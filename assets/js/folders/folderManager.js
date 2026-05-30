import { openNoteId, showMainPage } from "../main.js";
import { loadNotesFromStorage, saveNotesToStorage } from "../storage.js";

const FOLDERS_KEY = "folders";

// ---- Load folders from localStorage ----
function loadFolders() {

    const folders =
        JSON.parse(localStorage.getItem(FOLDERS_KEY));

    return Array.isArray(folders)
        ? folders
        : [];
}

// ---- Save folders to localStorage ----
export function saveFolders(folders) {

    localStorage.setItem(
        FOLDERS_KEY,
        JSON.stringify(folders)
    );
}

// ---- Get all folders ----
export function getFolders() {

    return loadFolders();
}

// ---- Create a new folder ----
export function createFolder(name) {

    const trimmed = name.trim();

    if (!trimmed) return null;

    const folders = loadFolders();

    // Prevent duplicate names
    const exists = folders.some(folder =>
        folder.name.trim() === trimmed
    );

    if (exists) {

        alert("Folder names must be unique!");

        return null;
    }

    const newFolder = {

        folder_id: "folder_" + Date.now(),

        name: trimmed,

        createdAt: Date.now()
    };

    folders.push(newFolder);

    saveFolders(folders);

    return newFolder;
}

// ---- Find folder by ID ----
export function getFolderById(folderId) {

    const folders = loadFolders();

    return (
        folders.find(
            folder => folder.folder_id === folderId
        ) || null
    );
}

// ---- Delete folder ----
export function deleteFolder(folderId) {

    const folders = loadFolders();
    

    const updatedFolders = folders.filter(
        folder => folder.folder_id !== folderId
    );

    saveFolders(updatedFolders);

    const notes = loadNotesFromStorage();
    const updatedNotes = notes.filter(n => n.folderId !== folderId);
    saveNotesToStorage(updatedNotes);

    const notesInFolder = notes.filter(n => n.folderId == folderId);
    notesInFolder.forEach(note => {
        if (note.note_id == openNoteId){
            showMainPage();
            return;
        }
    });
}

export function renameFolder(folderId, newName) {
    const folders = loadFolders();
    const index = folders.findIndex(folder => folder.folder_id == folderId);
    folders[index].name = newName;
    saveFolders(folders);
}


export function isValidName(newName, folderIdToIgnore) {
    const trimmed = newName.trim();
    
    // 1. Check for empty
    if (trimmed === "") return false;
    
    const folders = loadFolders();
    
    // 2. Check for uniqueness
    // We look for any folder where the name matches AND the ID is DIFFERENT
    const isDuplicate = folders.some(f => 
        f.name === trimmed && 
        f.folder_id !== folderIdToIgnore
    );
    
    return !isDuplicate;
}

export function moveNoteToFolder(noteId, folderId) {
    const notes = loadNotesFromStorage();
    const index = notes.findIndex(note => note.note_id == noteId);
    notes[index].folderId = folderId;
    saveNotesToStorage(notes);
}

