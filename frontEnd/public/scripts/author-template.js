<<<<<<< HEAD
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
    
    // Modal Elements
    const deleteModal = document.getElementById('deleteModalOverlay');
    const deleteNameTarget = document.getElementById('delete-template-name');
    const confirmDeleteBtn = document.getElementById('confirm-delete-btn');
    const cancelDeleteBtn = document.getElementById('cancel-delete-btn');
    const closeDeleteBtn = document.getElementById('close-delete-modal');

    // Library Modal & File Elements
    const libraryModal = document.getElementById('libraryModalOverlay');
    const openLibBtn = document.getElementById('open-library-btn');
    const closeLibBtn = document.getElementById('close-library-modal');
    const libraryGrid = document.getElementById('library-grid');
    const fileInput = document.getElementById('image-upload-input');
    const dndZone = document.getElementById('dnd-zone');
    
    // Global State
    let savedTemplates =[];
    let templateToDeleteId = null;
    let currentSelectedTag = "";
    
    // ==========================================
    // 3. Fetch Data (Templates API & Tags)
    // ==========================================
    async function loadTemplates() {
        try {
            const response = await fetch('/api/templates');
            if (!response.ok) throw new Error('API down');
            savedTemplates = await response.json();
        } catch (error) {
            console.warn("Could not load templates from SQL Server. Check backend.", error);
            savedTemplates =[];
        }
        renderTemplateDropdown();
    }
    
    // Initial Load
    await loadTemplates();
    
    try {
        const tagsResponse = await fetch('/scripts/data/tags.json');
        const tagsData = await tagsResponse.json();
        if(tagsData.length > 0) {
            tagsSelected.innerText = tagsData[0].label;
            currentSelectedTag = tagsData[0].value;
            
            tagsList.innerHTML = '';
            tagsData.forEach(t => {
                const item = document.createElement('div');
                item.className = 'select-item tag-item';
                item.dataset.value = t.value;
                item.innerText = t.label;
                item.addEventListener('click', () => {
                    tagsSelected.innerText = item.innerText;
                    currentSelectedTag = item.getAttribute('data-value');
                    tagsList.classList.add('select-hide');
                });
                tagsList.appendChild(item);
            });
        }
    } catch(error) {
        console.warn("Failed to load tags.json");
    }
    
    // ==========================================
    // 4. Custom Dropdown Logic
    // ==========================================
    document.addEventListener("click", function (e) {
        if (!e.target.closest('.custom-select')) {
            tplList.classList.add('select-hide');
            tagsList.classList.add('select-hide');
        }
    });
    
    tplSelected.addEventListener("click", (e) => {
        e.stopPropagation();
        tagsList.classList.add('select-hide');
        tplList.classList.toggle("select-hide");
    });
    
    function renderTemplateDropdown() {
        tplList.innerHTML = ''; 
        if (savedTemplates.length === 0) {
            tplList.innerHTML = `<div style="padding:10px; color:#666; font-style:italic;">No templates saved.</div>`;
            return;
        }
        savedTemplates.forEach(tpl => {
            const item = document.createElement('div');
            item.className = 'select-item tpl-item';
            
            item.innerHTML = `
                <span class="tpl-name">${tpl.name}</span>
                <button type="button" class="delete-icon" data-id="${tpl.id}" title="Delete Template">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            `;
            item.addEventListener('click', (e) => {
                if(e.target.closest('.delete-icon')) return;
                tplSelected.innerText = tpl.name;
                loadTemplateIntoEditor(tpl);
                tplList.classList.add('select-hide');
            });
            const deleteBtn = item.querySelector('.delete-icon');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                openDeleteModal(tpl.id, tpl.name);
            });
            tplList.appendChild(item);
        });
    }
    
    function loadTemplateIntoEditor(tpl) {
        templateIdInput.value = tpl.name;
        subjectLineInput.value = tpl.subject;
        quill.clipboard.dangerouslyPasteHTML(tpl.content);
    }
    
    tagsSelected.addEventListener("click", (e) => {
        e.stopPropagation();
        tplList.classList.add('select-hide');
        tagsList.classList.toggle("select-hide");
    });

    // ==========================================
    // 5. Form Buttons (Insert, Clear, Save)
    // ==========================================
    insertTagBtn.addEventListener('click', () => {
        const range = quill.getSelection(true);
        if (range && currentSelectedTag) {
            quill.insertText(range.index, currentSelectedTag);
            quill.setSelection(range.index + currentSelectedTag.length);
        }
    });
    
    clearBtn.addEventListener('click', () => {
        if(confirm("Are you sure you want to completely clear this template form?")) {
            templateIdInput.value = '';
            subjectLineInput.value = '';
            quill.setText('');
            tplSelected.innerText = '-- Select a Saved Template --';
        }
    });
    
    saveBtn.addEventListener('click', async () => {
        const nameVal = templateIdInput.value.trim();
        if (!nameVal) {
            alert("Please provide a Template Identifier before saving.");
            return;
        }

        const existingTemplate = savedTemplates.find(t => t.name.toLowerCase() === nameVal.toLowerCase());
        
        const payload = {
            id: existingTemplate ? existingTemplate.id : null,
            name: nameVal,
            subject: subjectLineInput.value.trim(),
            content: quill.root.innerHTML
        };

        try {
            const response = await fetch('/api/templates', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error("Save Failed");

            await loadTemplates();
            tplSelected.innerText = nameVal;
            
            alert(`Template "${nameVal}" successfully saved to database!`);
        } catch (error) {
            console.error(error);
            alert("Failed to save template. Check database connection.");
        }
    });

    // ==========================================
    // 6. Delete Modal Functionality
    // ==========================================
    function openDeleteModal(id, name) {
        templateToDeleteId = id;
        deleteNameTarget.innerText = name;
        deleteModal.style.display = 'flex';
        tplList.classList.add('select-hide'); 
    }
    function closeDeleteModal() {
        deleteModal.style.display = 'none';
        templateToDeleteId = null;
    }
    closeDeleteBtn.addEventListener('click', closeDeleteModal);
    cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    
    confirmDeleteBtn.addEventListener('click', async () => {
        if (templateToDeleteId) {
            try {
                await fetch(`/api/templates/${templateToDeleteId}`, {
                    method: 'DELETE'
                });

                await loadTemplates();
                
                if (tplSelected.innerText === deleteNameTarget.innerText) {
                    templateIdInput.value = '';
                    subjectLineInput.value = '';
                    quill.setText('');
                    tplSelected.innerText = '-- Select a Saved Template --';
                }
                closeDeleteModal();
                alert("Template deleted successfully.");
            } catch (error) {
                console.error(error);
                alert("Failed to delete template from database.");
            }
        }
    });
    
    deleteModal.addEventListener('click', (e) => {
        if (e.target === deleteModal) closeDeleteModal();
    });

    // ==========================================
    // 7. Image Library & Drag/Drop Upload
    // ==========================================
    function getLibrary() {
        try { return JSON.parse(localStorage.getItem('pcc_image_library')) || []; }
        catch(e) { return[]; }
    }

    function addToLibrary(dataUrl) {
        const lib = getLibrary();
        lib.push(dataUrl);
        try { 
            localStorage.setItem('pcc_image_library', JSON.stringify(lib)); 
        } catch(e) {
            alert("Image library storage is full! Could not save the image. Try clearing some data.");
        }
    }

    if (dndZone && fileInput) {
        dndZone.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => handleFiles(e.target.files));['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dndZone.addEventListener(eventName, (e) => { e.preventDefault(); e.stopPropagation(); }, false);
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            dndZone.addEventListener(eventName, () => dndZone.classList.add('drag-over'), false);
        });['dragleave', 'drop'].forEach(eventName => {
            dndZone.addEventListener(eventName, () => dndZone.classList.remove('drag-over'), false);
        });

        dndZone.addEventListener('drop', (e) => handleFiles(e.dataTransfer.files), false);

        function handleFiles(files) {
            if (!files || !files.length) return;
            const file = files[0];
            if (!file.type.startsWith('image/')) {
                alert("Please select an image file.");
                return;
            }
            const reader = new FileReader();
            reader.onload = (e) => {
                const src = e.target.result;
                addToLibrary(src); 
                
                const range = quill.getSelection(true) || { index: quill.getLength() };
                quill.insertEmbed(range.index, 'image', src);
                quill.setSelection(range.index + 1);
            };
            reader.readAsDataURL(file);
            fileInput.value = ""; 
        }
    }

    if (openLibBtn && libraryModal) {
        openLibBtn.addEventListener('click', () => {
            renderLibrary();
            libraryModal.style.display = 'flex';
        });

        closeLibBtn.addEventListener('click', () => {
            libraryModal.style.display = 'none';
        });

        libraryModal.addEventListener('click', (e) => {
            if (e.target === libraryModal) libraryModal.style.display = 'none';
        });
    }

    function renderLibrary() {
        const lib = getLibrary();
        libraryGrid.innerHTML = '';
        if (lib.length === 0) {
            libraryGrid.innerHTML = '<div class="library-empty">No images found. Upload some to the Image Assets zone!</div>';
            return;
        }
        lib.forEach(src => {
            const div = document.createElement('div');
            div.className = 'library-item';
            div.innerHTML = `<img src="${src}" alt="Library Asset">`;
            div.addEventListener('click', () => {
                const range = quill.getSelection(true) || { index: quill.getLength() };
                quill.insertEmbed(range.index, 'image', src);
                quill.setSelection(range.index + 1);
                libraryModal.style.display = 'none';
            });
            libraryGrid.appendChild(div);
        });
    }
=======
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
    
    // Modal Elements
    const deleteModal = document.getElementById('deleteModalOverlay');
    const deleteNameTarget = document.getElementById('delete-template-name');
    const confirmDeleteBtn = document.getElementById('confirm-delete-btn');
    const cancelDeleteBtn = document.getElementById('cancel-delete-btn');
    const closeDeleteBtn = document.getElementById('close-delete-modal');

    // Library Modal & File Elements
    const libraryModal = document.getElementById('libraryModalOverlay');
    const openLibBtn = document.getElementById('open-library-btn');
    const closeLibBtn = document.getElementById('close-library-modal');
    const libraryGrid = document.getElementById('library-grid');
    const fileInput = document.getElementById('image-upload-input');
    const dndZone = document.getElementById('dnd-zone');
    
    // Global State
    let savedTemplates =[];
    let templateToDeleteId = null;
    let currentSelectedTag = "";
    
    // ==========================================
    // 3. Fetch Data (Templates API & Tags)
    // ==========================================
    async function loadTemplates() {
        try {
            const response = await fetch('/api/templates');
            if (!response.ok) throw new Error('API down');
            savedTemplates = await response.json();
        } catch (error) {
            console.warn("Could not load templates from SQL Server. Check backend.", error);
            savedTemplates =[];
        }
        renderTemplateDropdown();
    }
    
    // Initial Load
    await loadTemplates();
    
    try {
        const tagsResponse = await fetch('/scripts/data/tags.json');
        const tagsData = await tagsResponse.json();
        if(tagsData.length > 0) {
            tagsSelected.innerText = tagsData[0].label;
            currentSelectedTag = tagsData[0].value;
            
            tagsList.innerHTML = '';
            tagsData.forEach(t => {
                const item = document.createElement('div');
                item.className = 'select-item tag-item';
                item.dataset.value = t.value;
                item.innerText = t.label;
                item.addEventListener('click', () => {
                    tagsSelected.innerText = item.innerText;
                    currentSelectedTag = item.getAttribute('data-value');
                    tagsList.classList.add('select-hide');
                });
                tagsList.appendChild(item);
            });
        }
    } catch(error) {
        console.warn("Failed to load tags.json");
    }
    
    // ==========================================
    // 4. Custom Dropdown Logic
    // ==========================================
    document.addEventListener("click", function (e) {
        if (!e.target.closest('.custom-select')) {
            tplList.classList.add('select-hide');
            tagsList.classList.add('select-hide');
        }
    });
    
    tplSelected.addEventListener("click", (e) => {
        e.stopPropagation();
        tagsList.classList.add('select-hide');
        tplList.classList.toggle("select-hide");
    });
    
    function renderTemplateDropdown() {
        tplList.innerHTML = ''; 
        if (savedTemplates.length === 0) {
            tplList.innerHTML = `<div style="padding:10px; color:#666; font-style:italic;">No templates saved.</div>`;
            return;
        }
        savedTemplates.forEach(tpl => {
            const item = document.createElement('div');
            item.className = 'select-item tpl-item';
            
            item.innerHTML = `
                <span class="tpl-name">${tpl.name}</span>
                <button type="button" class="delete-icon" data-id="${tpl.id}" title="Delete Template">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            `;
            item.addEventListener('click', (e) => {
                if(e.target.closest('.delete-icon')) return;
                tplSelected.innerText = tpl.name;
                loadTemplateIntoEditor(tpl);
                tplList.classList.add('select-hide');
            });
            const deleteBtn = item.querySelector('.delete-icon');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                openDeleteModal(tpl.id, tpl.name);
            });
            tplList.appendChild(item);
        });
    }
    
    function loadTemplateIntoEditor(tpl) {
        templateIdInput.value = tpl.name;
        subjectLineInput.value = tpl.subject;
        quill.clipboard.dangerouslyPasteHTML(tpl.content);
    }
    
    tagsSelected.addEventListener("click", (e) => {
        e.stopPropagation();
        tplList.classList.add('select-hide');
        tagsList.classList.toggle("select-hide");
    });

    // ==========================================
    // 5. Form Buttons (Insert, Clear, Save)
    // ==========================================
    insertTagBtn.addEventListener('click', () => {
        const range = quill.getSelection(true);
        if (range && currentSelectedTag) {
            quill.insertText(range.index, currentSelectedTag);
            quill.setSelection(range.index + currentSelectedTag.length);
        }
    });
    
    clearBtn.addEventListener('click', () => {
        if(confirm("Are you sure you want to completely clear this template form?")) {
            templateIdInput.value = '';
            subjectLineInput.value = '';
            quill.setText('');
            tplSelected.innerText = '-- Select a Saved Template --';
        }
    });
    
    saveBtn.addEventListener('click', async () => {
        const nameVal = templateIdInput.value.trim();
        if (!nameVal) {
            alert("Please provide a Template Identifier before saving.");
            return;
        }

        const existingTemplate = savedTemplates.find(t => t.name.toLowerCase() === nameVal.toLowerCase());
        
        const payload = {
            id: existingTemplate ? existingTemplate.id : null,
            name: nameVal,
            subject: subjectLineInput.value.trim(),
            content: quill.root.innerHTML
        };

        try {
            const response = await fetch('/api/templates', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error("Save Failed");

            await loadTemplates();
            tplSelected.innerText = nameVal;
            
            alert(`Template "${nameVal}" successfully saved to database!`);
        } catch (error) {
            console.error(error);
            alert("Failed to save template. Check database connection.");
        }
    });

    // ==========================================
    // 6. Delete Modal Functionality
    // ==========================================
    function openDeleteModal(id, name) {
        templateToDeleteId = id;
        deleteNameTarget.innerText = name;
        deleteModal.style.display = 'flex';
        tplList.classList.add('select-hide'); 
    }
    function closeDeleteModal() {
        deleteModal.style.display = 'none';
        templateToDeleteId = null;
    }
    closeDeleteBtn.addEventListener('click', closeDeleteModal);
    cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    
    confirmDeleteBtn.addEventListener('click', async () => {
        if (templateToDeleteId) {
            try {
                await fetch(`/api/templates/${templateToDeleteId}`, {
                    method: 'DELETE'
                });

                await loadTemplates();
                
                if (tplSelected.innerText === deleteNameTarget.innerText) {
                    templateIdInput.value = '';
                    subjectLineInput.value = '';
                    quill.setText('');
                    tplSelected.innerText = '-- Select a Saved Template --';
                }
                closeDeleteModal();
                alert("Template deleted successfully.");
            } catch (error) {
                console.error(error);
                alert("Failed to delete template from database.");
            }
        }
    });
    
    deleteModal.addEventListener('click', (e) => {
        if (e.target === deleteModal) closeDeleteModal();
    });

    // ==========================================
    // 7. Image Library & Drag/Drop Upload
    // ==========================================
    function getLibrary() {
        try { return JSON.parse(localStorage.getItem('pcc_image_library')) || []; }
        catch(e) { return[]; }
    }

    function addToLibrary(dataUrl) {
        const lib = getLibrary();
        lib.push(dataUrl);
        try { 
            localStorage.setItem('pcc_image_library', JSON.stringify(lib)); 
        } catch(e) {
            alert("Image library storage is full! Could not save the image. Try clearing some data.");
        }
    }

    if (dndZone && fileInput) {
        dndZone.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => handleFiles(e.target.files));['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dndZone.addEventListener(eventName, (e) => { e.preventDefault(); e.stopPropagation(); }, false);
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            dndZone.addEventListener(eventName, () => dndZone.classList.add('drag-over'), false);
        });['dragleave', 'drop'].forEach(eventName => {
            dndZone.addEventListener(eventName, () => dndZone.classList.remove('drag-over'), false);
        });

        dndZone.addEventListener('drop', (e) => handleFiles(e.dataTransfer.files), false);

        function handleFiles(files) {
            if (!files || !files.length) return;
            const file = files[0];
            if (!file.type.startsWith('image/')) {
                alert("Please select an image file.");
                return;
            }
            const reader = new FileReader();
            reader.onload = (e) => {
                const src = e.target.result;
                addToLibrary(src); 
                
                const range = quill.getSelection(true) || { index: quill.getLength() };
                quill.insertEmbed(range.index, 'image', src);
                quill.setSelection(range.index + 1);
            };
            reader.readAsDataURL(file);
            fileInput.value = ""; 
        }
    }

    if (openLibBtn && libraryModal) {
        openLibBtn.addEventListener('click', () => {
            renderLibrary();
            libraryModal.style.display = 'flex';
        });

        closeLibBtn.addEventListener('click', () => {
            libraryModal.style.display = 'none';
        });

        libraryModal.addEventListener('click', (e) => {
            if (e.target === libraryModal) libraryModal.style.display = 'none';
        });
    }

    function renderLibrary() {
        const lib = getLibrary();
        libraryGrid.innerHTML = '';
        if (lib.length === 0) {
            libraryGrid.innerHTML = '<div class="library-empty">No images found. Upload some to the Image Assets zone!</div>';
            return;
        }
        lib.forEach(src => {
            const div = document.createElement('div');
            div.className = 'library-item';
            div.innerHTML = `<img src="${src}" alt="Library Asset">`;
            div.addEventListener('click', () => {
                const range = quill.getSelection(true) || { index: quill.getLength() };
                quill.insertEmbed(range.index, 'image', src);
                quill.setSelection(range.index + 1);
                libraryModal.style.display = 'none';
            });
            libraryGrid.appendChild(div);
        });
    }
>>>>>>> billy-c-sprint-2-sms
});