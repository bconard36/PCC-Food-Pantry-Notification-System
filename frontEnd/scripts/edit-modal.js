document.addEventListener("DOMContentLoaded", function () {
    // 1. Initialize Quill editor 
    // Note: The toolbar is auto-hidden by CSS (.ql-toolbar) to strictly match the visual prompt
    const quill = new Quill('#editor', {
        theme: 'snow'
    });

    // 2. Setup Modal interactions
    const modalOverlay = document.getElementById("editModalOverlay");
    const editButtons = document.querySelectorAll(".btn-view-edit");
    const closeBtn = document.querySelector(".modal-close");

    // Open Modal when any 'View / Edit' button is clicked
    editButtons.forEach(button => {
        button.addEventListener("click", () => {
            modalOverlay.style.display = "flex";
        });
    });

    // Close Modal on clicking the 'x'
    closeBtn.addEventListener("click", () => {
        modalOverlay.style.display = "none";
    });

    // Close Modal on clicking dark background overlay area
    modalOverlay.addEventListener("click", (e) => {
        if (e.target === modalOverlay) {
            modalOverlay.style.display = "none";
        }
    });
});