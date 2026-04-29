document.addEventListener("DOMContentLoaded", async () => {
    
    // ==========================================
    // 1. Initialize Editor
    // ==========================================
    const quill = new Quill('#editor', {
        theme: 'snow',
        modules: { toolbar: '#toolbar-container' }
    });

    // ==========================================
    // 2. Element References (HOISTED)
    // Hoisting these to the top prevents the Temporal Dead Zone (TDZ) 
    // ReferenceErrors when functions below try to use them.
    // ==========================================
    const templateIdInput = document.getElementById('template-id');
    const subjectLineInput = document.getElementById('subject-line');
    const insertTagBtn = document.getElementById('insert-tag-btn');
    const clearBtn = document.getElementById('clear-btn');
    const saveBtn = document.getElementById('save-btn');

    // Templates Dropdown Elements
    const tplDropdown = document.getElementById('template-dropdown');
    const tplSelected = document.getElementById('template-selected-text');
    const tplList = document.getElementById('template-list');

    // Tags Dropdown Elements
    const tagsSelected = document.getElementById('tags-selected-text');
    const tagsList = document.getElementById('tags-list');
    const tagItems = document.querySelectorAll('.tag-item');

    // Modal Elements
    const deleteModal = document.getElementById('deleteModalOverlay');
    const deleteNameTarget = document.getElementById('delete-template-name');
    const confirmDeleteBtn = document.getElementById('confirm-delete-btn');
    const cancelDeleteBtn = document.getElementById('cancel-delete-btn');
    const closeDeleteBtn = document.getElementById('close-delete-modal');

    // Global State
    let savedTemplates =[];
    let templateToDeleteId = null;
    let currentSelectedTag = "[(FullName)]"; // default

    // ==========================================
    // 3. Fetch Templates (JSON Loading)
    // ==========================================
    try {
        // Using your updated path
        const response = await fetch('scripts/data/mock-templates.json');
        if (!response.ok) throw new Error('Network response was not ok');
        savedTemplates = await response.json();
    } catch (error) {
        console.warn("Could not load scripts/data/mock-templates.json. Using empty array.", error);
        savedTemplates =[];
    }
    
    // Call render ONLY after variables are hoisted and data is fetched
    renderTemplateDropdown();

    // ==========================================
    // 4. Custom Dropdown Logic
    // ==========================================
    
    // Close dropdowns if clicked outside anywhere on the document
    document.addEventListener("click", function (e) {
        if (!e.target.closest('.custom-select')) {
            tplList.classList.add('select-hide');
            tagsList.classList.add('select-hide');
        }
    });

    // TEMPLATES DROPDOWN logic
    tplSelected.addEventListener("click", (e) => {
        e.stopPropagation();
        // Hide the tags dropdown so they don't overlap
        tagsList.classList.add('select-hide');
        tplList.classList.toggle("select-hide");
    });

    function renderTemplateDropdown() {
        tplList.innerHTML = ''; // Clear list

        if (savedTemplates.length === 0) {
            tplList.innerHTML = `<div style="padding:10px; color:#666; font-style:italic;">No templates saved.</div>`;
            return;
        }

        savedTemplates.forEach(tpl => {
            const item = document.createElement('div');
            item.className = 'select-item tpl-item';
            
            // Build the item contents (Name on left, Delete button on right)
            item.innerHTML = `
                <span class="tpl-name">${tpl.name}</span>
                <button type="button" class="delete-icon" data-id="${tpl.id}" title="Delete Template">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            `;

            // Click on the overall item (loads the template)
            item.addEventListener('click', (e) => {
                // Ignore if they specifically clicked the delete icon
                if(e.target.closest('.delete-icon')) return;

                tplSelected.innerText = tpl.name;
                loadTemplateIntoEditor(tpl);
                tplList.classList.add('select-hide');
            });

            // Click on the delete icon (opens modal)
            const deleteBtn = item.querySelector('.delete-icon');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevents the item click event from firing simultaneously
                openDeleteModal(tpl.id, tpl.name);
            });

            tplList.appendChild(item);
        });
    }

    function loadTemplateIntoEditor(tpl) {
        templateIdInput.value = tpl.name;
        subjectLineInput.value = tpl.subject;
        // Quill's pasteHTML safely interprets the HTML styling from the JSON
        quill.clipboard.dangerouslyPasteHTML(tpl.content);
    }

    // TAGS DROPDOWN logic
    tagsSelected.addEventListener("click", (e) => {
        e.stopPropagation();
        tplList.classList.add('select-hide');
        tagsList.classList.toggle("select-hide");
    });

    tagItems.forEach(item => {
        item.addEventListener('click', () => {
            tagsSelected.innerText = item.innerText;
            currentSelectedTag = item.getAttribute('data-value');
            tagsList.classList.add('select-hide');
        });
    });


    // ==========================================
    // 5. Form Buttons (Insert, Clear, Save)
    // ==========================================
    
    // Insert Tag into Quill
    insertTagBtn.addEventListener('click', () => {
        const range = quill.getSelection(true);
        if (range) {
            quill.insertText(range.index, currentSelectedTag);
            quill.setSelection(range.index + currentSelectedTag.length);
        }
    });

    // Clear Button
    clearBtn.addEventListener('click', () => {
        if(confirm("Are you sure you want to completely clear this template form?")) {
            templateIdInput.value = '';
            subjectLineInput.value = '';
            quill.setText('');
            tplSelected.innerText = '-- Select a Saved Template --';
        }
    });

    // Save Button (Dynamically adds to list and re-renders)
    saveBtn.addEventListener('click', () => {
        const nameVal = templateIdInput.value.trim();

        if (!nameVal) {
            alert("Please provide a Template Identifier before saving.");
            return;
        }

        // Build the new template object
        const newTemplate = {
            id: 'tpl-' + Date.now(), // Generate a fake unique ID
            name: nameVal,
            subject: subjectLineInput.value.trim(),
            content: quill.root.innerHTML
        };

        // Check if replacing an existing template or creating a new one
        const existingIndex = savedTemplates.findIndex(t => t.name.toLowerCase() === nameVal.toLowerCase());
        
        if (existingIndex >= 0) {
            // Overwrite existing
            savedTemplates[existingIndex] = { ...savedTemplates[existingIndex], ...newTemplate, id: savedTemplates[existingIndex].id };
        } else {
            // Push new
            savedTemplates.push(newTemplate);
        }

        // Update the UI
        renderTemplateDropdown();
        tplSelected.innerText = nameVal;
        
        alert(`Template "${nameVal}" successfully saved to database!`);
    });


    // ==========================================
    // 6. Delete Modal Functionality
    // ==========================================
    function openDeleteModal(id, name) {
        templateToDeleteId = id;
        deleteNameTarget.innerText = name;
        deleteModal.style.display = 'flex';
        tplList.classList.add('select-hide'); // hide dropdown behind modal
    }

    function closeDeleteModal() {
        deleteModal.style.display = 'none';
        templateToDeleteId = null;
    }

    closeDeleteBtn.addEventListener('click', closeDeleteModal);
    cancelDeleteBtn.addEventListener('click', closeDeleteModal);

    // Confirm Deletion
    confirmDeleteBtn.addEventListener('click', () => {
        if (templateToDeleteId) {
            // Remove from array
            savedTemplates = savedTemplates.filter(t => t.id !== templateToDeleteId);
            
            // Re-render dropdown list
            renderTemplateDropdown();
            
            // If the deleted template is currently loaded, clear the form automatically
            if (tplSelected.innerText === deleteNameTarget.innerText) {
                templateIdInput.value = '';
                subjectLineInput.value = '';
                quill.setText('');
                tplSelected.innerText = '-- Select a Saved Template --';
            }

            closeDeleteModal();
            alert("Template deleted successfully.");
        }
    });

    // Close Modal on clicking dark overlay background
    deleteModal.addEventListener('click', (e) => {
        if (e.target === deleteModal) closeDeleteModal();
    });

});