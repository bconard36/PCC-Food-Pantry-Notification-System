/**================================================================================
 * Author: Billy Conard & Jackson Kelley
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

if (user === null) {
    alert("Access Denied");
    window.location.href = "/";
}

/**
 * Displays user data on the dashboard after successful login 
 * Checks if the current page is the dashboard and if the user object exists before displaying user data  
 * @param {Object} user - user object containing user data from the server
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

/*
 * Checks users role and toggles the menu attributes accordingly
 */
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
 * Logs the user out by hiding dashboard content and displaying a sign out message on all pages 
 * After a short delay, the user is redirected to the login page 
 */
const logOut = () => {
    const dashboardTitle = document.querySelector(".dashboard-title");
    const notifWindow = document.querySelector(".notifications-container");

    if (dashboardTitle) dashboardTitle.setAttribute("hidden", "true"); 
    if (notifWindow) notifWindow.setAttribute("hidden", "true"); 
    if (userNav) userNav.setAttribute("hidden", "true");
    if (dashStudentNav) dashStudentNav.setAttribute("hidden", "true");
    if (dashAdminMenu) dashAdminMenu.setAttribute("hidden", "true");
    
    if (userWelcome) {
        userWelcome.textContent = "Signing you out...";
        userWelcome.style.color = "#0080AA";
        userWelcome.style.fontWeight = "400";
        userWelcome.removeAttribute("hidden"); 
    }
    
    setTimeout(() => { window.location.href = "/"; }, 1000);
}

/*
 * Attach event listener to the sign out button 
 * When clicked, the logOut function is invoked to display a sign out message
 * When applicable, i.e. dashboard.ejs, page content will be hidden as the user is signed out 
 */
const logOutBtn = document.querySelector(".sign-out-link");
if (logOutBtn) {
    logOutBtn.addEventListener("click", () => { logOut(); });
}

/*
 * Fetches and displays user notifications on the dashboard after successful login 
 * On page load, a request is sent to the server to fetch the user's notifications 
 * If found, notificaions are displayed in a preview list 
 */
document.addEventListener("DOMContentLoaded", async () => {
    const notifContainer = document.querySelector(".notifications-container");
    const noNotif = document.querySelector(".no-notifications");
    
    if (notifContainer && window.location.pathname.includes("dashboard")) {
        try {
            const res = await fetch("/api/dashboard/notifications");
            const notifications = await res.json();

            let previewList = document.getElementById("dashboard-notification-list");
            if (!previewList) {
                previewList = document.createElement("div");
                previewList.id = "dashboard-notification-list";
                previewList.style.width = "90%";
                previewList.style.marginTop = "15px";
                notifContainer.appendChild(previewList);
            }

            if (notifications.length > 0) {
                if(noNotif) noNotif.style.display = "none";
                document.getElementById('mailbox').style.display = 'none';

                let html = `<ul style="list-style: none; padding: 0; margin: 0; text-align: left;">`;
                notifications.forEach(n => {
                    const dateStr = new Date(n.DateSent).toLocaleDateString();
                    let snippet = n.Message.replace(/<[^>]*>?/gm, '').trim();
                    if(snippet.length > 90) snippet = snippet.substring(0, 90) + '...';
                    
                    const catLabel = n.Category.replace('_', ' ').toUpperCase();
                    
                    html += `
                    <li style="border-bottom: 1px solid #E5E7EB; padding: 15px 0;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                            <strong style="color: #0080AA; font-size: 1.1rem;">${n.Subject}</strong>
                            <span style="font-size: 0.75rem; color: #fff; background: #0080AA; padding: 3px 8px; border-radius: 12px; font-weight: bold;">${catLabel}</span>
                        </div>
                        <p style="font-size: 0.9rem; color: #4B5563; margin: 0 0 5px 0;">${snippet}</p>
                        <span style="font-size: 0.8rem; color: #9CA3AF;">Sent on ${dateStr}</span>
                    </li>`;
                });
                html += `</ul>`;
                previewList.innerHTML = html;
            } else {
                if(noNotif) noNotif.innerText = "You have no recent notifications for your subscribed categories.";
            }

        } catch (err) {
            console.error("Error loading dashboard preview", err);
        }
    }
});