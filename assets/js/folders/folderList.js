import { getFolders, deleteFolder, isValidName, renameFolder, moveNoteToFolder } from './folderManager.js';
import { loadNotesFromStorage } from '../storage.js';
import { showNoteForm } from '../editor.js';
import { renderNotesList } from '../notesList.js';

/**
 * Renders the list of notes for a specific folder inside its dropdown.
 * @param {string} folderId The ID of the folder.
 * @param {HTMLElement} container The <ul> element to render notes into.
 */
function renderNotesForFolder(folderId, container) {
    container.innerHTML = ''; // Clear previous notes
    const allNotes = loadNotesFromStorage();
    const folderNotes = allNotes.filter(note => note.folderId === folderId);

    if (folderNotes.length === 0) {
        const emptyMsg = document.createElement('li');
        emptyMsg.textContent = 'یادداشتی موجود نیست';
        emptyMsg.style.cursor = 'default';
        emptyMsg.style.opacity = '0.7';
        container.appendChild(emptyMsg);
        return;
    }

    folderNotes.forEach(note => {
        const noteItem = document.createElement('li');
        noteItem.textContent = note.title || 'untitled note';
        noteItem.dataset.noteId = note.note_id;

       
        noteItem.setAttribute('draggable', true);
        noteItem.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', note.note_id);
        });

        // Click to open the note in the editor for modification
        noteItem.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent other click events
            noteItem.classList.add("active");
            showNoteForm(note.note_id, folderId);
        });

        container.appendChild(noteItem);
    });
}

/**
 * Renders the entire list of folders in the sidebar.
 */
export function renderFolders() {
    const foldersListContainer = document.getElementById('foldersList');
    if (!foldersListContainer) return;

    // Ensure the container has the class for animation
    foldersListContainer.classList.add('dropdown-list');
    const folders = getFolders();
    foldersListContainer.innerHTML = ''; // Clear before re-rendering

    foldersList.classList.remove('hidden');
    foldersList.classList.add('open');

    if (folders.length === 0) {
        const emptyMessage = document.createElement('li');
        emptyMessage.className = 'empty-folder-message';
        emptyMessage.textContent = 'هنوز پوشه‌ای نساخته‌اید.';
        foldersListContainer.appendChild(emptyMessage);
        return;
    }

    folders.forEach(folder => {
        // Main <li> for the folder item row
        const folderLi = document.createElement('li');
        folderLi.className = 'folder-item';
        folderLi.dataset.folderId = folder.folder_id;

        // --- Add Drop Zone Listeners ---
        folderLi.addEventListener('dragover', (e) => {
            e.preventDefault(); // Required to allow dropping
            folderLi.style.backgroundColor = '#374151'; // visual feedback
        });

        folderLi.addEventListener('dragleave', () => {
            folderLi.style.backgroundColor = ''; //Reset style
        });

        folderLi.addEventListener('drop', (e) => {
            e.preventDefault();
            folderLi.style.backgroundColor = '';

            const noteId = e.dataTransfer.getData('text/plain');
            moveNoteToFolder(noteId, folder.folder_id);
            renderFolders();
            renderNotesList();
        });

        // Div to group the '+' button and folder name
        const contentDiv = document.createElement('div');
        contentDiv.className = 'folder-item-content';
        
        // '+' button to add a new note to this folder
        const addNoteBtn = document.createElement('span');
        addNoteBtn.className = 'add-note-to-folder';
        addNoteBtn.textContent = '+';
        addNoteBtn.setAttribute('aria-label', `یادداشت جدید در ${folder.name}`);
        addNoteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            // Directly call showNoteForm to open the editor for a new note
            showNoteForm(null, folder.folder_id);
        });

        // to delete folder
        const deleteFolderBtn = document.createElement('span');
        deleteFolderBtn.className = 'delete-folder-btn';
        deleteFolderBtn.textContent = '🗑️';
        deleteFolderBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const confirmDelete = confirm("Delete this folder?");

            if (!confirmDelete) return;
            deleteFolder(folder.folder_id);
            renderFolders();
            renderNotesList();
        })

        const folderNameInput = document.createElement('input');
        folderNameInput.className = 'folder-name';
        folderNameInput.value = folder.name;

        // 1. Store the original name when the user clicks inside to edit
        folderNameInput.addEventListener('focus', (e) => {
            e.target.dataset.originalValue = e.target.value;
        });

        // 2. Handle 'Enter' key and 'blur' (clicking away)
        const handleRename = (e) => {
            const input = e.target;
            const newName = input.value.trim();
            const originalName = input.dataset.originalValue;

            // Validate the new name
            if (isValidName(newName, folder.folder_id)) { // Define your validation logic here
                // Update the folder name in your data store
                renameFolder(folder.folder_id, newName);
                input.blur(); // Remove focus
            } else {
                // Validation failed
                alert("Invalid folder name! Name must be unique and not empty.");
                // Reset the value
                input.value = originalName;
                input.blur();
            }
        };

        // Listen for Enter key
        folderNameInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                if (e.target.value !== e.target.dataset.originalValue){
                    handleRename(e);
                }
                e.target.blur();
            }
        });

        // Also handle clicking away (blur)
        folderNameInput.addEventListener('blur', (e) => {
            // Only trigger if the value actually changed
            if (e.target.value !== e.target.dataset.originalValue) {
                handleRename(e);
            }
        });


        contentDiv.appendChild(addNoteBtn);
        contentDiv.appendChild(deleteFolderBtn);
        contentDiv.appendChild(folderNameInput);

        // '▼' button to toggle the notes list dropdown
        const toggleNotesBtn = document.createElement('span');
        toggleNotesBtn.className = 'toggle-notes-in-folder';
        toggleNotesBtn.innerHTML = '▼';
        toggleNotesBtn.setAttribute('aria-label', `نمایش یادداشت‌های ${folder.name}`);
        
        folderLi.appendChild(contentDiv);
        folderLi.appendChild(toggleNotesBtn);

        // The <ul> that will contain the notes for this folder
        const notesUl = document.createElement('ul');
        notesUl.className = 'notes-in-folder-list dropdown-list';
        notesUl.id = `notes-for-folder-${folder.folder_id}`;

        // Event listener to show/hide notes
        const toggleAction = (e) => {
            e.stopPropagation();
            const isOpen = notesUl.classList.toggle('open');
            toggleNotesBtn.classList.toggle('open', isOpen);
            if (isOpen) {
                renderNotesForFolder(folder.folder_id, notesUl);
            }
        };

        toggleNotesBtn.addEventListener('click', toggleAction);
        //contentDiv.addEventListener('click', toggleAction); // Also allow clicking the name

        foldersListContainer.appendChild(folderLi);
        foldersListContainer.appendChild(notesUl); // Append the notes list right after the folder item
    });
}
