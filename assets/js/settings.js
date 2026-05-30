import { renderFolders } from "./folders/folderList.js";
import { renderNotesList } from "./notesList.js";

export function initSettings() {
    const settingsBtn = document.getElementById('settingsBtn');
    const settingsPanel = document.getElementById('settingsPanel');
    const themeToggle = document.getElementById('themeToggle');
    const exportDataBtn = document.getElementById('exportDataBtn');
    const importDataBtn = document.getElementById('importDataBtn');
    const importFileInput = document.getElementById('importFileInput');

    // Sort Elements
    const folderSortBy = document.getElementById('folderSortBy');
    const folderSortDir = document.getElementById('folderSortDir');
    const noteSortBy = document.getElementById('noteSortBy');
    const noteSortDir = document.getElementById('noteSortDir');
    const applySortBtn = document.getElementById('applySortBtn');

    // 1. Toggle panel visibility
    settingsBtn.addEventListener('click', () => {
        settingsPanel.classList.toggle('hidden');
    });

    // 2. Load saved theme from localStorage
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        themeToggle.checked = true;
    }

    // 3. Listen for theme toggle changes
    themeToggle.addEventListener('change', (e) => {
        if (e.target.checked) {
            document.body.classList.add('dark-theme');
            localStorage.setItem('theme', 'dark');
        } else {
            document.body.classList.remove('dark-theme');
            localStorage.setItem('theme', 'light');
        }
    });

    // --- Export Logic ---
    if (exportDataBtn) {
        exportDataBtn.addEventListener('click', () => {
            const notes = JSON.parse(localStorage.getItem("notes")) || [];
            const folders = JSON.parse(localStorage.getItem("folders")) || [];
            // Grab theme (usually stored as a string like "light" or "dark")
            const theme = localStorage.getItem("theme") || "light"; 
            
            const backupData = {
                notes: notes,
                folders: folders,
                theme: theme
            };

            const dataStr = JSON.stringify(backupData, null, 2);
            const blob = new Blob([dataStr], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = "notes_backup.json";
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        });
    }

    // --- Import Logic ---
    if (importDataBtn && importFileInput) {
        importDataBtn.addEventListener('click', () => {
            importFileInput.click(); // Trigger the hidden file input
        });

        importFileInput.addEventListener('change', (event) => {
            const file = event.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const importedData = JSON.parse(e.target.result);
                    
                    // Basic validation
                    if (importedData.notes && importedData.folders) {
                        localStorage.setItem("notes", JSON.stringify(importedData.notes));
                        localStorage.setItem("folders", JSON.stringify(importedData.folders));
                        
                        // Load and save the theme if it exists
                        if (importedData.theme) {
                            // Extract theme string in case it was accidentally saved as an object previously
                            const themeValue = typeof importedData.theme === 'object' ? importedData.theme.theme : importedData.theme;
                            localStorage.setItem("theme", themeValue);
                        }
                        
                        alert("Data successfully loaded! The application will now reload.");
                        location.reload(); // Reload to reflect changes across the whole app
                    } else {
                        alert("Invalid file format. The JSON must contain 'notes' and 'folders' arrays.");
                    }
                } catch (error) {
                    alert("Error reading JSON file.");
                }
                
                // Clear the input so the same file can be selected again if needed
                event.target.value = ''; 
            };
            
            reader.readAsText(file);
        });
    }


    // --- Sorting Logic ---
    function sortArray(arr, key, direction) {
        return arr.sort((a, b) => {
            let valA = a[key];
            let valB = b[key];

            // Graceful fallback: Folders don't have 'updatedAt'. Use 'createdAt' instead.
            if (valA === undefined) valA = a['createdAt'] || 0;
            if (valB === undefined) valB = b['createdAt'] || 0;

            // Handle string comparisons (title or name)
            if (typeof valA === 'string' && typeof valB === 'string') {
                return direction === 'asc' 
                    ? valA.localeCompare(valB, undefined, { numeric: true, sensitivity: 'base' }) 
                    : valB.localeCompare(valA, undefined, { numeric: true, sensitivity: 'base' });
            }
            
            // Handle numeric comparisons (createdAt, updatedAt timestamps)
            return direction === 'asc' ? valA - valB : valB - valA;
        });
    }

    applySortBtn.addEventListener('click', () => {
        let folders = JSON.parse(localStorage.getItem('folders')) || [];
        let notes = JSON.parse(localStorage.getItem('notes')) || [];

        const fSortBy = folderSortBy.value;
        const fSortDir = folderSortDir.value;
        const nSortBy = noteSortBy.value;
        const nSortDir = noteSortDir.value;

        folders = sortArray(folders, fSortBy, fSortDir);
        notes = sortArray(notes, nSortBy, nSortDir);

        // Put pinned notes back at the top if you want to maintain pinned order
        // (Optional: remove this if you want absolute sorting regardless of pin status)
        notes.sort((a, b) => (b.pinned === true) - (a.pinned === true));

        localStorage.setItem('folders', JSON.stringify(folders));
        localStorage.setItem('notes', JSON.stringify(notes));

        alert('Sorting applied and saved!');
        renderFolders();
        renderNotesList();
    });

}

