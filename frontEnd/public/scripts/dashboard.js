/**================================================================================
 * Author: Billy Conard
 * Date: 05/11/2026
 * Overview: This file contains logic to dynamically display user data upon successful
 * login. sessionStorage is used for storing user data, and will be 
 * expanded to connect other aspects of the program, like notification received or unread
 * notifications. 
 * 
 * This file simply demonstrates Session Management, allowing the user's name who 
 * successfully logged in to be displayed in the dashboard.
 =================================================================================*/
const user = sessionStorage.getItem("FirstName");
const userWelcome = document.getElementById("user-welcome");
const userNav = document.getElementById("user-menu");
const dashStudentNav = document.getElementById("student-nav");
const dashAdminMenu = document.getElementById("admin-nav");
const role = sessionStorage.getItem("Role");

/**
 * Displays and formats user's first name on the dashboard after successful login
 * This function is called after the user is verified to be logged in 
 * The user's first name is dynamically displayed on the dashboard
 * For Admin users, additional admin-specific functionality is handled here 
 */
const displayUserData = (user) => {
    if (window.location.pathname.includes("dashboard")) {
        if (userWelcome && user) {
            userWelcome.textContent = `Welcome, ${user}!`;
            userWelcome.style.color = "#0080AA";
            userWelcome.style.fontWeight = "400";
            userWelcome.removeAttribute("hidden");
        }
    }
}

/**
 * Logs the user out by clearing sessionStorage and redirecting to the login page 
 */
const logOut = () => {
    const dashboardTitle = document.querySelector(".dashboard-title");
    const notifWindow = document.querySelector(".notifications-container");

    sessionStorage.clear(); // Clear session storage

    if (dashboardTitle) {
        dashboardTitle.setAttribute("hidden", "true"); // Hide dashboard content on signout
    }

    if (notifWindow) {
        notifWindow.setAttribute("hidden", "true"); // Hide dashboard content on signout
    }

    if (userNav) {
        userNav.setAttribute("hidden", "true");
    }
    
    if (dashStudentNav) {
        dashStudentNav.setAttribute("hidden", "true");
    }

    if (dashAdminMenu) {
    dashAdminMenu.setAttribute("hidden", "true");
    }
    
    if (userWelcome) {
        userWelcome.textContent = "Signing you out...";
        userWelcome.removeAttribute("hidden"); // Change display message
    }
    
    setTimeout(() => {
        window.location.href = "/";
    }, 1000); // Redirect after 1 second
}

/*
 * Checks if a user is logged in by checking sessionStorage for the user's first name 
 * If no user is found, an alert is displayed and user is redirected to the login page 
 * If found, a welcome message containing the user's name is displayed 
 * A sign-out button is also provided, which clears sessionStorage and redirects to login page
 */

if (role?.toLowerCase() === "subscriber") {
    document.body.dataset.role = "subscriber";
    // Show student nav, hide admin nav
    if (dashAdminMenu) dashAdminMenu.setAttribute("hidden", "true");
    displayUserData(user);

    // ...existing code for notifications...
    const displayNotifications = () => {
        const notifWindow = document.querySelector(".notifications-container");
        const mailbox = document.getElementById("mailbox");
        const noNotifMsg = document.querySelector(".no-notifications");
        const newNotifMsg = document.querySelector(".new-notifications");
        const badge = document.getElementById("mailbox-badge");
        const newNotifications = sessionStorage.getItem("NewNotifications");
        if (newNotifications === "true") {
            noNotifMsg.setAttribute("hidden", "true");
            badge.removeAttribute("hidden");
            newNotifMsg.removeAttribute("hidden");
            badge.style.color = "#FF0000";
        }
    }

    displayNotifications();
    const logOutBtn = document.getElementById("sign-out-link");
    if (logOutBtn) logOutBtn.addEventListener("click", () => { logOut(); });
} else if (role?.toLowerCase() === "admin") {
    document.body.dataset.role = "admin";
    // Show admin nav, hide student nav
    if (dashStudentNav) dashStudentNav.setAttribute("hidden", "true");
    displayUserData(user);
    const logOutBtn = document.getElementById("sign-out-link");
    if (logOutBtn) logOutBtn.addEventListener("click", () => { logOut(); });
}