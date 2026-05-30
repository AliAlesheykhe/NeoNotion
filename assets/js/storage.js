export function loadNotesFromStorage() {
    return JSON.parse(localStorage.getItem("notes")) || [];
}

export function saveNotesToStorage(notes) {
    localStorage.setItem("notes", JSON.stringify(notes));
}
