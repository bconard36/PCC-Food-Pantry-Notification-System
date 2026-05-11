/**================================================================================
 * Author: Billy Conard
 * Date: 05/11/2026
 * Overview: This file contains logic to dynamically display user data upon successful
 * login. The built-in sessionStorage module is used for storing user data, and will be 
 * expanded to connect notifications and other user data. 
 * 
 * This file simply demonstrates Session Management, allowing the user's name who 
 * successfully logged in to be displayed pon the dashboard.
 =================================================================================*/

const userWelcome = document.getElementById("user-welcome");

const user = sessionStorage.getItem("FirstName");

userWelcome.textContent = `Welcome, ${user}!`;
userWelcome.style.color = "#0080AA";
userWelcome.style.fontWeight = "400";