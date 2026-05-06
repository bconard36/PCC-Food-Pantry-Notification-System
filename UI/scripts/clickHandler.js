/**================================================================================
 * Author: Billy Conard
 * Date: 04/26/2026
 * Overview: This file contains click-handler logic for the client side of the 
 * PCC food notification system, specifically the account creation and login interfaces. 
 * 
 * To streamline the login experience, form submissions are handled here using the 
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
        window.location.href = "create-account.html";
    });
};

// Event listener for Return to Sign In Button on Create Account Page
if (backToLogin) {
    backToLogin.addEventListener("click", () => {
        window.location.href = "index.html";
    });
};

/**
 * Event listeners for loginForm and createAccount form submissions 
 * Uses the fetch() method to respond dynamically to user input data 
 * Constants for forms and error message declared first 
 */
const errorMsg = document.getElementById("error-message");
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
                // If an error, handle using error message div 
                if (errorMsg) {
                    errorMsg.textContent = "Invalid Inputs. Please Try Again";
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

// Event Listener for Account Creation 
const createForm = document.querySelector(".account-form");
const mobileCreate = document.getElementById("mobile-create-btn"); // Mobile Create Button 
const desktopCreate = document.getElementById("desktop-create-btn"); // Desktop create button

if (createForm) {
    createForm.addEventListener("submit", async (event) => {
        try {
            event.preventDefault(); // Stop default behavior first 

            const userData = new FormData(createForm);
            const userValues = Object.fromEntries(userData.entries());

            // Fetch a resource, just as above
            let response = await fetch("/createAccount", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(userValues)
            });

            if (!response.ok) {
                const errorMsg = document.getElementById("error-message");

                if (errorMsg) {
                    errorMsg.textContent = "Invalid inputs. Please Try Again.";
                    errorMsg.style.color = "#FF0000";
                    errorMsg.style.fontWeight = "400";
                    errorMsg.style.paddingTop = "10px";
                }
                
            } else {
                const successMsg = document.getElementById("success-message");
                if (mobileCreate) {
                    // Display success message and redirect mobile page
                    if (successMsg) {
                        successMsg.textContent = "Success! Account Created!";
                        successMsg.style.color = "#0080AA";
                        successMsg.style.fontWeight = "500";
                        successMsg.style.fontStyle = "italic";
                        successMsg.style.fontSize = "2rem"
                        successMsg.style.paddingTop = "10px";
                        createForm.reset();
                    }
                    setTimeout(() => {
                        window.location.href = "index.html"
                    }, 1500); // Redirect to login after short delay
                }

                if (desktopCreate) {
                    // Display success message and stay on page 
                    if (successMsg) {
                        successMsg.textContent = "Success! Account Created!";
                        successMsg.style.color = "#0080AA";
                        successMsg.style.fontWeight = "500";
                        successMsg.style.fontStyle = "italic";
                        successMsg.style.fontSize = "2rem"
                        successMsg.style.paddingTop = "10px";
                        createForm.reset();
                    }
                }
                

                
                
            }
        } catch (err) {
            console.error(err);
        }
    });
}

