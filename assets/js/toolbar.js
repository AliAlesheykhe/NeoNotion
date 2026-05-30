import { renderNotesList } from "./notesList.js";


export function toggleFormat(command, button, bodyInput, scheduleAutoSave){
    bodyInput.focus();

    document.execCommand(command, false, null);

    const isActive = document.queryCommandState(command);
    button.classList.toggle("active", isActive);

    scheduleAutoSave(true);
}

export function pinNote(pinNoteBtn, scheduleAutoSave) {
    pinNoteBtn.classList.toggle("active");

    scheduleAutoSave(true);
    renderNotesList();
}