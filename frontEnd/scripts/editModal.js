document.addEventListener("DOMContentLoaded", async function () {
    // 1. Initialize Quill editor with the custom modal toolbar
    const quill = new Quill('#editor', {
        theme: 'snow',
        modules: {
            toolbar: '#modal-toolbar-container'
        }
    });

    const modalOverlay = document.getElementById("editModalOverlay");
    const closeBtn = document.querySelector(".modal-close");
    const clearBtn = document.getElementById("modal-clear-btn");
    const insertTagBtn = document.getElementById("modal-insert-tag-btn");
    const compareNav = document.getElementById("modal-compare-nav");
    
    let currentSelectedTag = "";
    let compareGroup =[];
    let compareIndex = 0;

    // 2. Load and Populate Tags (using external tags.json)
    try {
        const res = await fetch('scripts/data/tags.json');
        const tags = await res.json();
        const tagsList = document.getElementById('modal-tags-list');
        const tagsSelected = document.getElementById('modal-tags-selected-text');
        
        if (tags.length > 0) {
            currentSelectedTag = tags[0].value;
            tagsSelected.innerText = tags[0].label;
            
            tags.forEach(t => {
                const item = document.createElement('div');
                item.className = 'select-item tag-item';
                item.innerText = t.label;
                item.addEventListener('click', (e) => {
                    e.stopPropagation();
                    currentSelectedTag = t.value;
                    tagsSelected.innerText = item.innerText;
                    tagsList.classList.add('select-hide');
                });
                tagsList.appendChild(item);
            });
        }
    } catch(e) {
        console.warn("Failed to load tags.json");
    }

    // 3. Load and Populate Templates 
    try {
        const res = await fetch('scripts/data/mock-templates.json');
        const templates = await res.json();
        const tplList = document.getElementById('modal-template-list');
        const tplSelected = document.getElementById('modal-template-selected-text');
        
        templates.forEach(tpl => {
            const item = document.createElement('div');
            item.className = 'select-item tpl-item';
            item.innerText = tpl.name;
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                quill.clipboard.dangerouslyPasteHTML(tpl.content);
                tplSelected.innerText = tpl.name;
                tplList.classList.add('select-hide');
            });
            tplList.appendChild(item);
        });
    } catch(e) {
        console.warn("Failed to load mock-templates.json");
    }

    // 4. Custom Dropdown Toggle Logic inside Modal
    document.getElementById('modal-tags-selected-text').addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('modal-template-list').classList.add('select-hide');
        document.getElementById('modal-tags-list').classList.toggle('select-hide');
    });

    document.getElementById('modal-template-selected-text').addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('modal-tags-list').classList.add('select-hide');
        document.getElementById('modal-template-list').classList.toggle('select-hide');
    });

    // Close dropdowns if clicking elsewhere in document
    document.addEventListener('click', () => {
        document.getElementById('modal-tags-list').classList.add('select-hide');
        document.getElementById('modal-template-list').classList.add('select-hide');
    });

    // 5. Insert Tag logic
    insertTagBtn.addEventListener('click', () => {
        const range = quill.getSelection(true);
        if (range && currentSelectedTag) {
            quill.insertText(range.index, currentSelectedTag);
            quill.setSelection(range.index + currentSelectedTag.length);
        }
    });

    // 6. Clear Message Button Logic
    clearBtn.addEventListener("click", () => {
        if(confirm("Are you sure you want to completely clear the message content?")) {
            quill.setText('');
            document.getElementById('modal-template-selected-text').innerText = '-- Load Template --';
        }
    });

    // 7. Event Delegation: Opens Standard Table Row Items
    document.body.addEventListener("click", function(e) {
        const viewBtn = e.target.closest(".btn-view-edit");
        if (viewBtn) {
            const msg = decodeURIComponent(viewBtn.getAttribute('data-message') || '');
            quill.clipboard.dangerouslyPasteHTML(msg);
            
            document.getElementById('modal-template-selected-text').innerText = '-- Load Template --';
            compareNav.style.display = "none"; // Hide comparative arrows on normal table open
            
            modalOverlay.style.display = "flex";
        }
    });

    // 8. Event Delegation: Opens Duplicate Items with Compare Mode Active
    window.addEventListener('openModalCompare', (e) => {
        compareGroup = e.detail.group;
        const currentId = e.detail.currentId;
        
        compareIndex = compareGroup.findIndex(log => log.id == currentId);
        if(compareIndex === -1) compareIndex = 0;

        loadCompareData();
        modalOverlay.style.display = 'flex';
    });

    function loadCompareData() {
        const log = compareGroup[compareIndex];
        const msg = log.message || '<p>No message content</p>';
        quill.clipboard.dangerouslyPasteHTML(msg);

        if(compareGroup.length > 1) {
            compareNav.style.display = 'flex';
            document.getElementById('compare-info').innerText = `${compareIndex + 1} of ${compareGroup.length} (${log.datetime.replace(/<br\s*\/?>/gi, ' ')})`;
        } else {
            compareNav.style.display = 'none';
        }
        document.getElementById('modal-template-selected-text').innerText = '-- Load Template --';
    }

    // Modal Arrow Listeners
    document.getElementById('compare-prev').addEventListener('click', () => {
        if(compareIndex > 0) { 
            compareIndex--; 
            loadCompareData(); 
        }
    });
    
    document.getElementById('compare-next').addEventListener('click', () => {
        if(compareIndex < compareGroup.length - 1) { 
            compareIndex++; 
            loadCompareData(); 
        }
    });

    closeBtn.addEventListener("click", () => {
        modalOverlay.style.display = "none";
    });

    modalOverlay.addEventListener("click", (e) => {
        if (e.target === modalOverlay) {
            modalOverlay.style.display = "none";
        }
    });

    // ==========================================
    // 9. Split Image Modal Logic (Library + Direct Upload)
    // ==========================================
    const splitModal = document.getElementById('splitImageModalOverlay');
    const openSplitBtn = document.getElementById('modal-image-btn');
    const closeSplitBtn = document.getElementById('close-split-modal');
    const splitLibraryGrid = document.getElementById('split-library-grid');
    const splitDndZone = document.getElementById('split-dnd-zone');
    const splitUploadInput = document.getElementById('split-image-upload');

    function getLibrary() {
        try { return JSON.parse(localStorage.getItem('pcc_image_library')) || []; }
        catch(e) { return[]; }
    }
    
    function addToLibrary(dataUrl) {
        const lib = getLibrary();
        lib.push(dataUrl);
        try { localStorage.setItem('pcc_image_library', JSON.stringify(lib)); }
        catch(e) { alert("Library storage is full. Please clear some space."); }
    }

    if (openSplitBtn && splitModal) {
        openSplitBtn.addEventListener('click', () => {
            renderSplitLibrary();
            splitModal.style.display = 'flex';
        });

        closeSplitBtn.addEventListener('click', () => {
            splitModal.style.display = 'none';
        });

        splitModal.addEventListener('click', (e) => {
            if (e.target === splitModal) splitModal.style.display = 'none';
        });
    }

    function renderSplitLibrary() {
        const lib = getLibrary();
        splitLibraryGrid.innerHTML = '';
        if (lib.length === 0) {
            splitLibraryGrid.innerHTML = '<div class="library-empty">No images found. Upload a new image on the right.</div>';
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
                splitModal.style.display = 'none';
            });
            splitLibraryGrid.appendChild(div);
        });
    }

    // Connect Drag & Drop + Click logic for split uploader (Inserts straight to editor)
    if (splitDndZone && splitUploadInput) {
        splitDndZone.addEventListener('click', () => splitUploadInput.click());
        splitUploadInput.addEventListener('change', (e) => handleSplitFiles(e.target.files));['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            splitDndZone.addEventListener(eventName, (e) => { e.preventDefault(); e.stopPropagation(); }, false);
        });['dragenter', 'dragover'].forEach(eventName => {
            splitDndZone.addEventListener(eventName, () => splitDndZone.classList.add('drag-over'), false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            splitDndZone.addEventListener(eventName, () => splitDndZone.classList.remove('drag-over'), false);
        });

        splitDndZone.addEventListener('drop', (e) => handleSplitFiles(e.dataTransfer.files), false);

        function handleSplitFiles(files) {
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
                renderSplitLibrary(); // Re-render local library view
                
                // Immediately insert into the Quill editor
                const range = quill.getSelection(true) || { index: quill.getLength() };
                quill.insertEmbed(range.index, 'image', src);
                quill.setSelection(range.index + 1);
                
                splitModal.style.display = 'none'; // Close modal seamlessly
            };
            reader.readAsDataURL(file);
            splitUploadInput.value = "";
        }
    }
});