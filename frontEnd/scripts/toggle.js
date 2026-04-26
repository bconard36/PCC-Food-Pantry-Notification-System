/**
 * Author: Billy Conard
 * Date: 04/26/2026
 * Overview: This file contains the toggle logic for the client side of the 
 * PCC food notification system. 
 */

const navToggle = document.getElementById("nav-toggle");
const studentMenu = document.getElementById("student-nav");

navToggle.addEventListener('click', () => {
    const isHidden = studentMenu.hasAttribute("hidden");
    studentMenu.toggleAttribute("hidden");
    navToggle.setAttribute('aria-expanded', !isHidden);
});