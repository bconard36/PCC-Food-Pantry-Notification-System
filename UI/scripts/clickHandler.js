/**================================================================================
 * Author: Billy Conard
 * Date: 04/26/2026
 * Overview: This file contains click-handler logic for the client side of the 
 * PCC food notification system, specifically the account creation and login interfaces. 
 * 
 * To streamline the login experience, form submission is handled here using the 
 * fetch() method. Rather than triggering a full page reload, fetch() sends the form 
 * data to the "/accountLogin" route and returns a promise - allowing the app to 
 * respond dynamically based on whether authentication succeeds or fails.
 =================================================================================*/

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
            event.preventDefault(); // Stop default behavior first 

            const formData = new FormData(loginForm);
            const formValues = Object.fromEntries(formData.entries());

            // Fetch a resource from the server 
            // Returns a promise that resolves to a response object
            let response = await fetch("/accountLogin", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formValues)
            });
            
            // Check if the response is not OK (error)
            if (!response.ok) {
                const errorMsg = document.getElementById("error-message");
                // If an error, handle using error message div 
                if (errorMsg) {
                    errorMsg.textContent = "Invalid Username or Password. Please Try Again";
                    errorMsg.style.color = "#FF0000";
                    errorMsg.style.fontWeight = "400";
                    loginForm.reset();
                } 
            } else {
                window.location.href = "/dashboard";
            }
        } catch (err) {
            console.error(err);
        }
    });
}

