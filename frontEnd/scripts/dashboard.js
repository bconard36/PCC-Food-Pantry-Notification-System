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

// Ensure user is valid before any other action
if (user === null) {
    alert("Access Denied");
    window.location.href = "index.html";
} else {
    // Display and style user welcome message
    userWelcome.textContent = `Welcome, ${user}!`;
    userWelcome.style.color = "#0080AA";
    userWelcome.style.fontWeight = "400";

    // Function to handle sign out 
    const logOut = () => {
        sessionStorage.clear(); // Clear session storage
        userWelcome.textContent = "Signing you out..."; // Change display message
        userNav.setAttribute("hidden", "true");
        setTimeout(() => {
            window.location.href = "index.html";
        }, 1000); // Redirect after 1 second
    }

    const logOutBtn = document.getElementById("sign-out");
    logOutBtn.addEventListener("click", () => {
        logOut();
    });
}