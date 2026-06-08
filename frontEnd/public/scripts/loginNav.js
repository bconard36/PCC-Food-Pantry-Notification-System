/**============================================
 * Author: Billy Conard
 * Date: 06/01/2026
 * Overview: This file contains the navigation toggle logic for the login page
 * of the PCC food notification system. 
 ============================================*/
// Global Constants
const nav = document.querySelector(".nav-toggle");
const studentNavMenu = document.querySelector(".nav-menu");
const userIcon = document.querySelector(".user-icon");
const userMenu = document.querySelector(".user-menu");

// Shared clearMenus logic to hide menus once open 
const clearMenus = () => {
    studentNavMenu.setAttribute("hidden", "true");
    userMenu.setAttribute("hidden", "true");
}

/* 
* Click handlers for Hamburger and User Icons 
* Toggles the hidden attribute like clickHandler.js
*/
nav.addEventListener("click", () => {
    const isHidden = studentNavMenu.hasAttribute("hidden");
    clearMenus();
    if (isHidden) {
        studentNavMenu.toggleAttribute("hidden");
        nav.setAttribute("aria-expanded", !isHidden);
    }
});

userIcon.addEventListener("click", () => {
    const isHidden = userMenu.hasAttribute("hidden");
    clearMenus();
    if (isHidden) {
        userMenu.toggleAttribute("hidden");
        userIcon.setAttribute("aria-expanded", !isHidden);
    }
});

/* 
* Event Listener to close all menus 
* When the user clicks outside of the menus, they will close 
*/
window.addEventListener("click", (event) => {
    if (!nav.contains(event.target) 
        && !userIcon.contains(event.target) 
        && !studentNavMenu.contains(event.target) 
        && !userMenu.contains(event.target)) {
            clearMenus();
        }
});



