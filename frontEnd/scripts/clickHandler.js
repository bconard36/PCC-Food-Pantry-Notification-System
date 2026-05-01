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

// Event Listener for Login Form Submission
const loginForm = document.getElementById("login-form");
loginForm.addEventListener("submit", async (event) => {
    try {
        let result;
        let response;
        event.preventDefault();

        const formData = new FormData(loginForm);

        fetch("/accountLogin", {
            method: "POST",
            body: formData
        })
        .then(response => response.text())
        .then(result => {
            alert(result);
            this.reset();
        });
    } catch (err) {
        console.error(err);
    }
});
