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

/*
 * Checks if a user is logged in by checking sessionStorage for the user's first name 
 * If no user is found, an alert is displayed and user is redirected to the login page 
 * If found, a welcome message containing the user's name is displayed 
 * A sign-out button is also provided, which clears sessionStorage and redirects to login page
 */
if (user === null) {
    alert("Access Denied");
    window.location.href = "index.html";
} else {
    // Display and style user welcome message
    userWelcome.textContent = `Welcome, ${user}!`;
    userWelcome.style.color = "#0080AA";
    userWelcome.style.fontWeight = "400";

    /* 
     * Checks to see if user has unread notifications
     * If so, the dashboard is updated to reflect this 
    */
    const displayNotifications = () => {
        // Store new/unread notificationIDs in sessionStorage 
        // If new/unread notifications exist, update dashboard dynamically
        const notifWindow = document.querySelector(".notifications-container");
        const mailbox = document.getElementById("mailbox");
        const noNotifMsg = document.querySelector(".no-notifications");
        const newNotifMsg = document.querySelector(".new-notifications");
        const badge = document.getElementById("mailbox-badge");

        // Example Logic for Demo Purposes 
        // Will be based on actual notification data from database 
        const newNotifications = sessionStorage.getItem("NewNotifications");
        if (newNotifications === "true") {
            noNotifMsg.setAttribute("hidden", "true");
            badge.removeAttribute("hidden");
            newNotifMsg.removeAttribute("hidden");
            badge.style.color = "#FF0000";
        }

    }

    /**
     * Logs the user out by clearing sessionStorage and redirecting to the login page 
     */
    const logOut = () => {
        const dashboardTitle = document.querySelector(".dashboard-title");
        const notifWindow = document.querySelector(".notifications-container");
        sessionStorage.clear(); // Clear session storage
        dashboardTitle.setAttribute("hidden", "true"); // Hide dashboard content on signout 
        notifWindow.setAttribute("hidden", "true"); // Hide dashboard content on signout
        userNav.setAttribute("hidden", "true");
        userWelcome.textContent = "Signing you out..."; // Change display message
        setTimeout(() => {
            window.location.href = "index.html";
        }, 1000); // Redirect after 1 second
    }

    const logOutBtn = document.getElementById("sign-out");
    logOutBtn.addEventListener("click", () => {
        logOut();
    });
}