/**============================================
 * Author: Billy Conard
 * Date: 04/26/2026
 * Overview: This file contains click-handler logic for the client side of the 
 * PCC food notification system. 
 ============================================*/

// Global Constants
const signUpButton = document.getElementById("new-sign-up-btn");
const backToLogin = document.getElementById("sign-in-return");

// Event listener for Sign Up Button on Log In Page
if (signUpButton) {
    signUpButton.addEventListener("click", () => {
        window.location.href = "create-account.html"
    });
};

// Event listener for Return to Sign In Button on Create Account Page
if (backToLogin) {
    backToLogin.addEventListener("click", () => {
        window.location.href = "index.html";
    });
};

// Event Listener for Login Form Submission
const loginForm = document.getElementById("login-form");
if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        try {
            event.preventDefault();

            const formData = new FormData(loginForm);
            const formValues = Object.fromEntries(formData.entries());

            let response = await fetch("/accountLogin", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formValues)
            })
            let result = await response.text();
            
            if (!response.ok) {
                const errorMsg = document.getElementById("error-message");
                errorMsg.textContent = "Invalid Username or Password. Please Try Again";
                errorMsg.style.color = "#FF0000";
                errorMsg.style.fontWeight = "400";
                loginForm.reset();
            } else {
                window.location.href = "/dashboard";
            }
        } catch (err) {
            console.error(err);
        }
    });
}

