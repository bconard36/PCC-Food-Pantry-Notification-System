document.addEventListener("DOMContentLoaded", function () {
    // Initialize Quill editor with the custom modal toolbar
    const quill = new Quill('#editor', {
        theme: 'snow',
        modules: {
            toolbar: '#modal-toolbar-container'
        }
    });

    const modalOverlay = document.getElementById("editModalOverlay");
    const closeBtn = document.querySelector(".modal-close");

    // Event Delegation: Listens on the whole document for clicks on dynamically added .btn-view-edit
    document.body.addEventListener("click", function(e) {
        if (e.target.closest(".btn-view-edit")) {
            modalOverlay.style.display = "flex";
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
});