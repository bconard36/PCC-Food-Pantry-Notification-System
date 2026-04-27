/**============================================
 * Author: Billy Conard
 * Date: 04/27/2026
 * Overview: This file contains click-handler logic for the client side of the 
 * PCC food notification system. 
 ============================================*/

// Add event listener for Sign Up Button on Log In Page
document.addEventListener('click', (event) => {
    const signUpButton = document.getElementById('new-sign-up-btn');
    if (signUpButton && event.target === signUpButton) {
        // Redirect to the sign-up page
        window.location.href = 'create-account.html'; 
    };
});