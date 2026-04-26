/**
 * Author: Billy Conard
 * Date: 04/26/2026
 * Overview: This file contains the toggle logic for the client side of the 
 * PCC food notification system. 
 */

const navToggle = document.getElementById("nav-toggle");
const navMenu = document.querySelector(".nav-menu");

navToggle.addEventListener('click', () => {
    const isHidden = navMenu.hasAttribute("hidden");
    navMenu.toggleAttribute("hidden"); // Show/hide menu
    navToggle.setAttribute("aria-expanded", !isHidden);
});