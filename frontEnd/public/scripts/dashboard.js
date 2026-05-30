/**================================================================================
 * Author: Billy Conard
 * Date: 05/11/2026
 * Overview: This file contains logic to dynamically display user data upon successful login. 
 * Menu attributes are toggled and dashboard page content is hidden on sign out
 * Holds the sign out logic for the Food Pantry Notification System
 =================================================================================*/
const user = window.currentUser;
const userWelcome = document.getElementById("user-welcome");
const userNav = document.getElementById("user-menu");
const dashStudentNav = document.getElementById("student-nav");
const dashAdminMenu = document.getElementById("admin-nav");

// Check for no user in sessionStorage first and redirect to login page if not found
if (user === null) {
    alert("Access Denied");
    window.location.href = "index.html";
}

/**
 * Displays and formats user's first name on the dashboard after successful login
 * This function is called after the user is verified to be logged in 
 * The user's first name is dynamically displayed on the dashboard
 * For Admin users, additional admin-specific functionality is handled here 
 */
const displayUserData = (user) => {
    if (window.location.pathname.includes("dashboard")) {
        if (userWelcome && user) {
            userWelcome.textContent = `Welcome, ${user.firstName}!`;
            userWelcome.style.color = "#0080AA";
            userWelcome.style.fontWeight = "400";
            userWelcome.removeAttribute("hidden");
        }
    }
}

if (user) {
    displayUserData(user);

    const role = user.role?.toLowerCase();

    if (role === "admin") {
        document.body.dataset.role = "admin";

        if (dashStudentNav) dashStudentNav.setAttribute("hidden", "true");

    } else {
        document.body.dataset.role = "subscriber";

        if (dashAdminMenu) dashAdminMenu.setAttribute("hidden", "true");
    }
}

/**
 * Logs the user out by clearing sessionStorage and redirecting to the login page 
 */
const logOut = () => {
    const dashboardTitle = document.querySelector(".dashboard-title");
    const notifWindow = document.querySelector(".notifications-container");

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
        userWelcome.style.color = "#0080AA";
        userWelcome.style.fontWeight = "400";
        userWelcome.removeAttribute("hidden"); // Change display message
    }
    
    setTimeout(() => {
        window.location.href = "/";
    }, 1000); // Redirect after 1 second
}


    // ...existing code for notifications...
    // const displayNotifications = () => {
    //     const notifWindow = document.querySelector(".notifications-container");
    //     const mailbox = document.getElementById("mailbox");
    //     const noNotifMsg = document.querySelector(".no-notifications");
    //     const newNotifMsg = document.querySelector(".new-notifications");
    //     const badge = document.getElementById("mailbox-badge");
    // }

    // displayNotifications();
    const logOutBtn = document.querySelector(".sign-out-link");
    if (logOutBtn) {
        logOutBtn.addEventListener("click", () => { logOut(); });
}