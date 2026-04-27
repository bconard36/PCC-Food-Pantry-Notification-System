/**
 * Author: Billy Conard
 * Date: 04/26/2026
 * Overview: This file contains the toggle logic for the client side of the 
 * PCC food notification system. 
 */

// Navigation Toggle Logic
// Start with Student Nav only 
// Admin nav will be added as conditional logic here once user role is established
// IF student then student-nav 
// IF admin then admin-nav
const navToggle = document.getElementById("nav-toggle");
const studentMenu = document.getElementById("student-nav");
// const adminMenu = document.getElementById("admin-nav");

navToggle.addEventListener('click', () => {
    const isHidden = studentMenu.hasAttribute("hidden");
    studentMenu.toggleAttribute("hidden");
    navToggle.setAttribute("aria-expanded", !isHidden);
});

// User Menu Toggle Logic 
// Same Menu for all users 
const userToggle = document.querySelector(".user-icon");
const userMenu = document.getElementById("user-menu");

userToggle.addEventListener('click', () => {
    const isHidden = userMenu.hasAttribute("hidden");
    userMenu.toggleAttribute("hidden");
    userToggle.setAttribute("aria-expanded", !isHidden);
});

// Right now, both menus can be open at the same time. 
// Write a method closeAllMenus() that:
// closes any menu that does not have an attribute of hidden
// Apply that method to the event listeners above

// Toggle Password Visibility on Create Account Page