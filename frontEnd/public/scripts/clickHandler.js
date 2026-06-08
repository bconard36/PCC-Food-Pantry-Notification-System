/**================================================================================
 * Author: Billy Conard
 * Date: 04/26/2026
 * Overview: This file contains click-handler logic and fetch routes for the client side 
 * of the PCC food notification system, specifically the account creation and login interfaces. 
 * 
 * Click handlers are attached to the 'Sign Up' home screen button, and the 
 * 'Return to Sign In' button on the create account page. 
 * 
 * To streamline the user experience - login, account creation, and password reset form 
 * submissions are handled here using the fetch() method. Rather than triggering a full 
 * page reload, fetch() sends the form data to the specified route and returns a promise, 
 * allowing the app to respond dynamically based on whether authentication succeeds or fails.
 =================================================================================*/

// Global Constants
const signUpButton = document.getElementById("new-sign-up-btn");
const backToLogin = document.getElementById("sign-in-return");
const passwordReset = document.getElementById("forgot-password-header");
const resetModal = document.getElementById("password-reset-modal");
const errorMsg = document.getElementById("error-message");
const loginForm = document.getElementById("login-form");
const createForm = document.querySelector(".account-form");
const successMsg = document.getElementById("success-message");
const resetHeader = document.getElementById("login-page-header")
const indexMsg = document.getElementById("index-msg");
const clearBtn = document.querySelector(".clear-btn");
const sealImg = document.getElementById("pcc-seal");
const resetLink = document.querySelector(".reset-password-link");
const closeBtn = document.querySelector(".close-button");
const resetBtn = document.getElementById("submit-reset");
const resetEmail = document.getElementById("email-reset");
const resetPasswordForm = document.getElementById("reset-password-form");
const resetMsg = document.getElementById("reset-message");

// Event listener for Sign Up Button on Log In Page
if (signUpButton) {
    signUpButton.addEventListener("click", () => {
        window.location.href = "/create-account";
    });
};

// Event listener for Return to Sign In Button on Create Account Page
if (backToLogin) {
    backToLogin.addEventListener("click", () => {
        window.location.href = "/";
    });
};

/*
 * Event listener for loginForm form submission
 * Uses the fetch() method to respond dynamically to user input data 
 */

// Login Form Event Listener
if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        try {
            event.preventDefault(); // Stop default behavior first 

            // Store form data in a new object
            const formData = new FormData(loginForm);
            // Extract values
            const formValues = Object.fromEntries(formData.entries());

            /*
             * Fetches a promise from the /accountLogin route, sending form data as JSON
             * If the response is not OK, an error message is displayed
             * If the response is OK, browser redirects to the dashboard
             */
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

/*
 * Event Listener for Create Account Form Submission 
 * Similar to login form, but with extra logic to account for mobile vs desktop buttons 
 * Success message styling is handled by a shared method 
 * Includes an event listener for real-time input validation error message handling (except for password fields)
 */
if (createForm) {
    createForm.addEventListener("submit", async (event) => {
        try {
            event.preventDefault(); // Stop default behavior first 

            // Store form data in a new object
            const userData = new FormData(createForm);
            // Extract values
            const userValues = Object.fromEntries(userData.entries());

            // Fetch a resource, just as above
            let response = await fetch("/create-account", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(userValues)
            });

            // Handle error responses
            if (!response.ok) {
                if (errorMsg) {
                    errorMsg.textContent = "Invalid inputs. Please Try Again.";
                    errorMsg.style.color = "#FF0000";
                    errorMsg.style.fontWeight = "400";
                    errorMsg.style.paddingTop = "10px";
                }
            } else {
                // Determine the button used to submit (mobile or desktop)
                const buttonUsed = event.submitter;
                /**
                 * Styles the message content and appearance
                 * @param {Object} msg - The message element to style 
                 * This is a shared method to style the success message across mobile and desktop viewports
                 */
                const styleMsg = (msg) => {
                    msg.textContent = "Success! Account Created!";
                    msg.style.color = "#0080AA";
                    msg.style.fontWeight = "500";
                    msg.style.fontStyle = "italic";
                    msg.style.fontSize = "2rem"
                    msg.style.paddingTop = "10px";
                }   

                // Mobile Create Button Event
                if (buttonUsed.id === "mobile-create-btn") {
                    if (successMsg) {
                        styleMsg(successMsg);
                        createForm.reset();
                        setTimeout(() => {
                            window.location.href = "/"
                        }, 1500); // Redirect to login after short delay
                    }
                // Desktop Create Button Event
                } else if (buttonUsed.id === "desktop-create-btn") {
                    if (successMsg) {
                        styleMsg(successMsg);
                        createForm.reset();
                    }
                } 
            }
        } catch (err) {
            console.error(err);
        }
    });
    
    // Clear error message text content
    // Done on ALL inputs EXCEPT password and confirm password - need real time validation err messages
    createForm.addEventListener("input", (event) => {
        if (event.target.id !== "password" && event.target.id !== "confirm-password") { 
            errorMsg.textContent = "";
        }
    });
}

/*
 * Event Listener for Clear Button on Create Account Form
 * Clears the error message along with form inputs 
*/
if (clearBtn) {
    clearBtn.addEventListener("click", () => {
        if (errorMsg) {
            errorMsg.textContent = "";
        }
    });
}

/*
 * Event Listener for Forgot Password Link 
 * Hides all login form and header content 
 * Replaces with a modal window requesting email verification for password reset
 */
if (passwordReset) {
    passwordReset.addEventListener("click", () => {
        const isHidden = resetModal.hasAttribute("hidden");

        if (isHidden) {
            resetModal.toggleAttribute("hidden");
            resetModal.setAttribute("aria-expanded", !isHidden);
            loginForm.setAttribute("hidden", "true");
            sealImg.setAttribute("hidden", "true");
            resetLink.setAttribute("hidden", "true");
            indexMsg.textContent = "Password Reset Form";
            resetHeader.textContent = "";
        }
    });
}

/* 
* Click Handler for Close Button in Password Reset Modal
* Hides the password reset modal window
* Replaces it with the login form 
*/
if(closeBtn) {
    closeBtn.addEventListener("click", () => {
        resetModal.toggleAttribute("hidden");
        loginForm.removeAttribute("hidden");
        sealImg.removeAttribute("hidden");
        resetLink.removeAttribute("hidden");
        resetHeader.textContent = "Account Sign In";
        indexMsg.textContent = "Welcome!";
    });
}


/*
 * Event Listener for Password Reset Form Submission 
 * Uses fetch() to send the email input data to server 
 * If the response is not OK, an error message is displayed
 * If the response is OK, a success message is displayed
 * Redirects to login page after short delay once email is sent 
 */
if (resetBtn) {
    resetBtn.addEventListener("click", async (event) => {
        try {
            event.preventDefault();

            // Capture user email for verification
            const userEmail = resetEmail.value.trim();

            if (userEmail) {
                /*
                * Fetches promise from the /reset-password route
                * Sends userEmail as JSON data
                */
                const response = await fetch("/reset-password", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ email: userEmail })
                });

                if (!response.ok) {
                    if (resetMsg) {
                        resetMsg.textContent = "Invalid Input. Please Try Again";
                        resetMsg.style.textAlign = "center";
                        resetMsg.style.color = "#FF0000";
                        resetMsg.style.fontWeight = "400";
                        resetEmail.value = "";
                    }
                } else {
                    if (resetMsg) { 
                        resetEmail.value = "";
                        resetMsg.textContent = "Email Sent! Please check your inbox - link will expire in 15 minutes.";
                        resetMsg.style.textAlign = "center";
                        resetMsg.style.color = "#0080AA";
                        resetMsg.style.fontWeight = "400";
                        resetMsg.style.fontSize = "0.9rem";
                        setTimeout(() => {
                            window.location.href = "/"  
                        }, 4000);
                    }
                }
            }
        } catch (err) {
            console.error(err);
        }
    });
}

/*
* Event listener for password reset form 
* Once successful, redirect to /reset-confirm with a success message
*/
if (resetPasswordForm) {
    resetPasswordForm.addEventListener("submit", async (event) => {
        try {
            event.preventDefault();

            // Password-Reset Specific Constants
            const updatedPassword = document.getElementById("reset-password").value;
            const updatedConfirmPassword = document.getElementById("confirm-reset-password").value;
            const token = document.getElementById("reset-token").value;
            const resetSuccessMsg = document.getElementById("reset-success-message");
            const errorMsg = document.getElementById("error-message");


            // Fetches promise from the reset-confirm route
            // Sends updated password and token as JSON data
            const response = await fetch("/reset-confirm", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ 
                    "reset-password": updatedPassword,
                    "confirm-reset-password": updatedConfirmPassword,
                    token: token
                })
            });

            if (!response.ok) {
                if (errorMsg) {
                    errorMsg.removeAttribute("hidden");
                    errorMsg.textContent = "Invalid Inputs. Please Try Again";
                    errorMsg.style.color = "#FF0000";
                    errorMsg.style.fontWeight = "400";
                }
            } else {
                resetSuccessMsg.removeAttribute("hidden");
                resetSuccessMsg.textContent = "Updating password...";
                resetSuccessMsg.style.color = "#0080AA";
                resetSuccessMsg.style.fontWeight = "400";
                resetSuccessMsg.style.fontSize = "1rem";
                setTimeout(() => {
                    window.location.href = "/reset-confirm";
                }, 2000);
                
            }
        } catch (err) {
            console.error(err);
        }
    });
}