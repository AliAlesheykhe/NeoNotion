export function initSearch(getNotesCallback, openNoteCallback) {
    const searchBtn = document.getElementById('searchBtn'); 
    const searchPanel = document.getElementById('searchPanel');
    const searchInput = document.getElementById('searchInput');
    const sortCriteria = document.getElementById('sortCriteria');
    const sortDirection = document.getElementById('sortDirection');
    const searchResults = document.getElementById('searchResults');

    // Toggle search panel
    searchBtn.addEventListener('click', () => {
        searchPanel.classList.toggle('hidden');
        if (!searchPanel.classList.contains('hidden')) {
            searchInput.focus();
            renderResults(); 
        }
    });

    // Event listeners for typing and sorting
    searchInput.addEventListener('input', renderResults);
    sortCriteria.addEventListener('change', renderResults);
    sortDirection.addEventListener('change', renderResults);

    function renderResults() {
        const query = searchInput.value.toLowerCase();
        const criteria = sortCriteria.value; // 'title', 'dateCreated', 'dateEdited'
        const direction = sortDirection.value; // 'asc', 'desc'
        
        let notes = getNotesCallback();

        // Filter by title
        let filteredNotes = notes.filter(note => 
            note.title.toLowerCase().includes(query)
        );

        // Map HTML select values to actual note object keys
        const keyMap = {
            'title': 'title',
            'dateCreated': 'createdAt',
            'dateEdited': 'updatedAt'
        };
        const sortKey = keyMap[criteria];

        // Sort results
        filteredNotes.sort((a, b) => {
            let valA = a[sortKey];
            let valB = b[sortKey];
            
            // Convert to lowercase if comparing strings (like titles)
            if (typeof valA === 'string') valA = valA.toLowerCase();
            if (typeof valB === 'string') valB = valB.toLowerCase();

            if (valA < valB) return direction === 'asc' ? -1 : 1;
            if (valA > valB) return direction === 'asc' ? 1 : -1;
            return 0;
        });

        // Render to DOM
        searchResults.innerHTML = '';
        filteredNotes.forEach(note => {
            const li = document.createElement('li');
            li.className = 'search-result-item';
            li.textContent = note.title || "بدون عنوان"; // Fallback just in case
            
            // Open note when clicked
            li.addEventListener('click', () => {
                openNoteCallback(note);
            });
            
            searchResults.appendChild(li);
        });
    }
}
