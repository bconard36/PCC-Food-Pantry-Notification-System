<<<<<<< HEAD
document.addEventListener("DOMContentLoaded", () => {
    // 1. Initialize Quill Editor
    const quill = new Quill('#editor', {
        theme: 'snow',
        modules: {
            toolbar: '#toolbar-container'
        }
    });

    // 2. Element References
    const insertTagBtn = document.getElementById('insert-tag-btn');
    const tagsDropdown = document.getElementById('available-tags');
    const clearBtn = document.getElementById('clear-btn');
    const saveBtn = document.getElementById('save-btn');
    const templateIdInput = document.getElementById('template-id');
    const subjectLineInput = document.getElementById('subject-line');
    const savedTemplatesDropdown = document.getElementById('saved-templates');

    // 3. Insert Tag Functionality
    insertTagBtn.addEventListener('click', () => {
        const tagValue = tagsDropdown.value;
        const range = quill.getSelection(true);
        if (range) {
            quill.insertText(range.index, tagValue);
            quill.setSelection(range.index + tagValue.length);
        }
    });

    // 4. Semantic Clear Form Functionality
    clearBtn.addEventListener('click', () => {
        if(confirm("Are you sure you want to completely clear this template form?")) {
            templateIdInput.value = '';
            subjectLineInput.value = '';
            quill.setText('');
            savedTemplatesDropdown.selectedIndex = 0;
        }
    });

    // 5. Semantic Save Form Action
    saveBtn.addEventListener('click', () => {
        if (!templateIdInput.value.trim()) {
            alert("Please provide a Template Identifier before saving.");
            return;
        }
        alert(`Template "${templateIdInput.value}" successfully saved to database!`);
    });

    // 6. Visual Drag & Drop Feedback
    const dndZone = document.getElementById('dnd-zone');['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dndZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) { e.preventDefault(); e.stopPropagation(); }

    ['dragenter', 'dragover'].forEach(eventName => {
        dndZone.addEventListener(eventName, () => {
            dndZone.style.backgroundColor = "#EBF4F7";
            dndZone.style.borderColor = "#0080AA";
            dndZone.style.color = "#0080AA";
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dndZone.addEventListener(eventName, () => {
            dndZone.style.backgroundColor = "#F9FAFB";
            dndZone.style.borderColor = "#9CA3AF";
            dndZone.style.color = "#4B5563";
        }, false);
    });

    dndZone.addEventListener('drop', (e) => {
        alert("Image dropped! (This is a mockup. In a full backend environment, this uploads the file and injects an <img> tag into the editor.)");
    }, false);
=======
document.addEventListener("DOMContentLoaded", () => {
    // 1. Initialize Quill Editor
    const quill = new Quill('#editor', {
        theme: 'snow',
        modules: {
            toolbar: '#toolbar-container'
        }
    });

    // 2. Element References
    const insertTagBtn = document.getElementById('insert-tag-btn');
    const tagsDropdown = document.getElementById('available-tags');
    const clearBtn = document.getElementById('clear-btn');
    const saveBtn = document.getElementById('save-btn');
    const templateIdInput = document.getElementById('template-id');
    const subjectLineInput = document.getElementById('subject-line');
    const savedTemplatesDropdown = document.getElementById('saved-templates');

    // 3. Insert Tag Functionality
    insertTagBtn.addEventListener('click', () => {
        const tagValue = tagsDropdown.value;
        const range = quill.getSelection(true);
        if (range) {
            quill.insertText(range.index, tagValue);
            quill.setSelection(range.index + tagValue.length);
        }
    });

    // 4. Semantic Clear Form Functionality
    clearBtn.addEventListener('click', () => {
        if(confirm("Are you sure you want to completely clear this template form?")) {
            templateIdInput.value = '';
            subjectLineInput.value = '';
            quill.setText('');
            savedTemplatesDropdown.selectedIndex = 0;
        }
    });

    // 5. Semantic Save Form Action
    saveBtn.addEventListener('click', () => {
        if (!templateIdInput.value.trim()) {
            alert("Please provide a Template Identifier before saving.");
            return;
        }
        alert(`Template "${templateIdInput.value}" successfully saved to database!`);
    });

    // 6. Visual Drag & Drop Feedback
    const dndZone = document.getElementById('dnd-zone');['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dndZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) { e.preventDefault(); e.stopPropagation(); }

    ['dragenter', 'dragover'].forEach(eventName => {
        dndZone.addEventListener(eventName, () => {
            dndZone.style.backgroundColor = "#EBF4F7";
            dndZone.style.borderColor = "#0080AA";
            dndZone.style.color = "#0080AA";
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dndZone.addEventListener(eventName, () => {
            dndZone.style.backgroundColor = "#F9FAFB";
            dndZone.style.borderColor = "#9CA3AF";
            dndZone.style.color = "#4B5563";
        }, false);
    });

    dndZone.addEventListener('drop', (e) => {
        alert("Image dropped! (This is a mockup. In a full backend environment, this uploads the file and injects an <img> tag into the editor.)");
    }, false);
>>>>>>> billy-c-sprint-2-sms
});