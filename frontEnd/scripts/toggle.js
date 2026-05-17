/**============================================
 * Author: Billy Conard
 * Date: 04/27/2026
 * Overview: This file contains the toggle logic for the client side of the 
 * PCC food notification system. 
 ============================================*/

// Constants for Menus and Toggles 
const navToggle = document.querySelector(".nav-toggle");
const studentMenu = document.querySelector(".nav-menu");
const userToggle = document.querySelector(".user-icon");
const userMenu = document.querySelector(".user-menu");

// Shared method to close all menus on click event
// Prevents both menus from being open at the same time 
const closeAllMenus = () => {
    if (studentMenu) studentMenu.setAttribute("hidden", "true");
    if (userMenu) userMenu.setAttribute("hidden", "true");
    if (navToggle) navToggle.setAttribute("aria-expanded", "false");
    if (userToggle) userToggle.setAttribute("aria-expanded", "false");
    // adminMenu.setAttribute("hidden");
}

/**
 * Navigation Toggle Logic
 * Start with Student Nav only 
 * Admin nav will be added as conditional logic here once user role is established
 * If student then student-nav - If admin then admin-nav
 */
if (navToggle && studentMenu) {
    navToggle.addEventListener('click', () => {
        const isHidden = studentMenu.hasAttribute("hidden"); // Set menu to hidden first
        closeAllMenus(); // Close all menus 
        if (isHidden) { // If menu is hidden, show 
            studentMenu.removeAttribute("hidden"); // Safer to remove instead of toggle since we enforce state
            navToggle.setAttribute("aria-expanded", "true");
        }
    });
}

// User Menu Toggle Logic 
if (userToggle && userMenu) {
    userToggle.addEventListener('click', () => {
        const isHidden = userMenu.hasAttribute("hidden"); // Set menu to hidden first
        closeAllMenus(); // Close all menus
        if (isHidden) { // If menu is hidden, show
            userMenu.removeAttribute("hidden");
            userToggle.setAttribute("aria-expanded", "true");
        }
    });
}

// Close menus when clicking outside of them
document.addEventListener('click', (event) => {
    const isNavClick = event.target.closest('.nav-toggle') || event.target.closest('.nav-menu');
    const isUserClick = event.target.closest('.user-icon') || event.target.closest('.user-menu');

    // If the user clicked somewhere that is NOT a menu or a toggle button, close all menus
    if (!isNavClick && !isUserClick) {
        closeAllMenus();
    }
});

// Toggle Password Visibility on Create Account Page
document.querySelectorAll(".password-toggle").forEach(eyeIcon => {
    eyeIcon.addEventListener("click", function() {
        // Get the password input before this SVG
        const passwordInput = this.previousElementSibling;

        // Toggle between password and text input type
        if (passwordInput.type === "password") {
            passwordInput.type = "text";
        } else {
            passwordInput.type = "password";
        }
    });
});