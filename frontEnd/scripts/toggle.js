/**============================================
 * Author: Billy Conard
 * Date: 04/27/2026
 * Overview: This file contains the toggle logic for the client side of the 
 * PCC food notification system. Toggles include Navigation and User Menus, 
 * and Password Visibility. 
 ============================================*/

// Constants for Menus and Toggles 
const navToggle = document.getElementById("nav-toggle");
const studentMenu = document.getElementById("student-nav");
const adminMenu = document.getElementById("admin-nav");
const userToggle = document.querySelector(".user-icon");
const userMenu = document.getElementById("user-menu");

/**
 * Closes all nav and user menus and resets aria-expanded attributes 
 */
const closeAllMenus = () => {
    studentMenu.setAttribute("hidden", "true");
    adminMenu.setAttribute("hidden", "true");
    userMenu.setAttribute("hidden", "true");
    navToggle.setAttribute("aria-expanded", "false")
    userToggle.setAttribute("aria-expanded", "false");
}

/*
 * Navigation Toggle Logic
 * Start with Student Nav only 
 * Admin nav will be added as conditional logic here once user role is established
 * If student then student-nav - If admin then admin-nav
 */
navToggle.addEventListener('click', () => {
    const role = document.body.dataset.role; // Get user role from data attribute on body
    const activeMenu = role === "admin" ? adminMenu : studentMenu; // Determine which menu to toggle
    const isHidden = activeMenu.hasAttribute("hidden"); // Set menu to hidden first
    closeAllMenus(); // Close all menus 
    if (isHidden) { // If menu is hidden, show 
        activeMenu.toggleAttribute("hidden");
        navToggle.setAttribute("aria-expanded", !isHidden);
    }
});

/*
 * User Menu Toggle Logic 
 * Similar to nav toggle, but with user menu and toggle instead
*/ 
userToggle.addEventListener('click', () => {
    const isHidden = userMenu.hasAttribute("hidden"); // Set menu to hidden first
    closeAllMenus(); // Close all menus
    if (isHidden) { // If menu is hidden, show
        userMenu.toggleAttribute("hidden");
        userToggle.setAttribute("aria-expanded", !isHidden);
    }
});

// Clear the navigation menus on click outside 
window.addEventListener("click", (event) => {
    if (!navToggle.contains(event.target) && !userToggle.contains(event.target) 
        && !studentMenu.contains(event.target) && !userMenu.contains(event.target)
    && !adminMenu.contains(event.target)) {
            closeAllMenus();
        }
})

/*
 * Password Visibility Toggle Logic 
 * Uses a forEach loop to add event listeners to all elements with the class "password-toggle" 
*/ 
document.querySelectorAll(".password-toggle").forEach(eyeIcon => {
    eyeIcon.addEventListener("click", function() {
        /* Get the password input before (to the left of) the clicked SVG
         * Uses previousElementSibling to target the input field directly before the toggle icon
         * This allows for multiple password fields to be toggled 
        */
        const passwordInput = this.previousElementSibling;

        // Toggle between password and text input type
        if (passwordInput.type === "password") {
            passwordInput.type = "text";
        } else {
            passwordInput.type = "password";
        }
    });
})