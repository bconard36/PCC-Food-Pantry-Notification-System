/**============================================
 * Author: Billy Conard
 * Date: 04/26/2026
 * Overview: This file contains click-handler logic for the client side of the 
 * PCC food notification system. 
 ============================================*/

// Add event listener for Sign Up Button on Log In Page
const signUpButton = document.getElementById('new-sign-up-btn');
    if (signUpButton) {
        signUpButton.addEventListener("click", () => {
            window.location.href = "create-account.html"
        });
    };
