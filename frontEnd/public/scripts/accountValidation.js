/**================================================================================
 * Input Validation Script for PCC Food Pantry Account Creation and Login
 * Author: Billy Conard
 * Date: 04/26/2026
 * Overview: This script provides client-side validation for the account creation and 
 * login forms on the PCC Food Pantry website. It ensures that user inputs meet specified 
 * criteria before allowing form submission, providing real-time password validation and 
 * graceful error handling to enhance user experience. 
 ==================================================================================*/
 /*
  * Login form validation - checks for empty fields and prevents submission if either field is empty
  * Provides user feedback through an error message and focuses the first empty field for correction
  */
document.addEventListener("DOMContentLoaded", async () => {
    const signInForm = document.getElementById('login-form');
    if (signInForm) {
        signInForm.addEventListener('submit', (event) => {
            const userInput = document.getElementById("username");
            const passwordInput = document.getElementById("password");
            const loginError = document.getElementById("error-message");

            // Prevent form submission if either field is empty and alert the user
            if (userInput.value.trim() === "" || passwordInput.value.trim() === "") {
                    event.preventDefault(); // Prevent form submission for validation
                    loginError.textContent = "Invalid Inputs. Please Try Again.";
                    loginError.style.color = "#FF0000";
                    loginError.style.fontWeight = "400";
                    userInput.focus();
                    userInput.addEventListener("input", () => {
                        loginError.textContent = "";
                    });
            }     
        });
    }

    /*
    * Create Account Form Validation
    * Validates all fields on account form 
    * Uses industry standard expressions for accepted Regex values 
    * Implements accepted character and length validations
    * Includes real time password validation 
    */
    const accountForm = document.querySelector(".account-form");

    /*
    * Real Time Password Validation Logic
    * Checks for password requirements as the user types the original password
    * Validates the confirm password field in real time against the validated password field
    */
    const passwordInput = document.getElementById("password");
    const confirmPasswordInput = document.getElementById("confirm-password");
    const resetPassword = document.getElementById("reset-password");
    const confirmResetPassword = document.getElementById("confirm-reset-password");
    const passwordError = document.getElementById("error-message");
    const specialCharRegex = /[!@#$%^&*(),.?":{}|<>]/; // Regular expression to check for special characters
    const numberRegex = /\d/; // Regular expression to check for numbers
    const upperCaseRegex = /[A-Z]/; // Regular expression to check for upper case letters
    const passwordMin = 12;
    const passwordMax = 20;

    /**
     * Adds real time validation on the two password fields 
     * Checks for password complexity and length requirements on the original password 
     * Checks for matching values between the original and confirm password fields
     * Provides specific feedback on which requirement(s) is not met 
     */
    if (passwordInput && confirmPasswordInput) {
        // Apply input listener to passwordInput first 
        passwordInput.addEventListener('input', () => {
            if (passwordInput.value == "") {
                passwordError.textContent = "";
            } else if (passwordInput.value.length < passwordMin) { // Special Formatting Check - Start with length then characters
                passwordError.textContent = `Passwords must be between 12 and 20 characters, containing at least 
                                            one Uppercase letter, one number (0-9), and one special character (!@#$%^&*(),.?\":{}|<>)`;
                passwordError.style.color = "#0080AA";
            } else if (passwordInput.value.length > passwordMax) {
                passwordError.textContent = "Password cannot exceed 20 characters";
                passwordError.style.color = "#0080AA";
            } else if (!upperCaseRegex.test(passwordInput.value)) {
                passwordError.textContent = "Password must contain at least one Uppercase letter";
                passwordError.style.color = "#0080AA";
            } else if (!numberRegex.test(passwordInput.value)) {
                passwordError.textContent = "Password must contain at least one number (0-9)";
                passwordError.style.color = "#0080AA";
            } else if (!specialCharRegex.test(passwordInput.value)) {
                passwordError.textContent = "Password must contain at least one special character (!@#$%^&*(),.?\":{}|<>)";
                passwordError.style.color = "#0080AA";
            } else if (specialCharRegex.test(passwordInput.value) 
                && (numberRegex.test(passwordInput.value)) 
                && (upperCaseRegex.test(passwordInput.value))) {
                passwordError.textContent = "";
            }
        });

        // Apply input listener for confirmPassword with multiple conditions 
        confirmPasswordInput.addEventListener('input', () => {
            // If the values do match, ensure password requirements are met 
            if (confirmPasswordInput.value === passwordInput.value) {
                if (!upperCaseRegex.test(confirmPasswordInput.value)) {
                    passwordError.textContent = "Password must contain at least one Uppercase letter"
                    passwordError.style.color = "#FF0000";
                } else if (!numberRegex.test(confirmPasswordInput.value)) {
                    passwordError.textContent = "Password must contain at least one number (0-9)";
                    passwordError.style.color = "#FF0000";
                } else if  (!specialCharRegex.test(confirmPasswordInput.value)) {
                    passwordError.textContent = "Password must contain at least one special character (!@#$%^&*(),.?\":{}|<>)";
                    passwordError.style.color = "#FF0000";
                } else {
                    passwordError.textContent = "";
                }
            }

            // If the values do not match
            if (confirmPasswordInput.value !== passwordInput.value) {
                passwordError.textContent = "Passwords do not match";
                passwordError.style.color = "#FF0000";
            } 
        });
    }

    // Real Time Password Validation for Password Confirmation
    if (resetPassword && confirmResetPassword) {
        resetPassword.addEventListener('input', () => {
            if (resetPassword.value == "") {
                passwordError.textContent = "";
            } else if (resetPassword.value.length < passwordMin) { // Special Formatting Check - Start with length then characters
                passwordError.textContent = `Passwords must be between 12 and 20 characters, containing at least 
                                            one Uppercase letter, one number (0-9), and one special character (!@#$%^&*(),.?\":{}|<>)`;
                passwordError.style.color = "#0080AA";
            } else if (resetPassword.value.length > passwordMax) {
                passwordError.textContent = "Password cannot exceed 20 characters";
                passwordError.style.color = "#0080AA";
            } else if (!upperCaseRegex.test(resetPassword.value)) {
                passwordError.textContent = "Password must contain at least one Uppercase letter";
                passwordError.style.color = "#0080AA";
            } else if (!numberRegex.test(resetPassword.value)) {
                passwordError.textContent = "Password must contain at least one number (0-9)";
                passwordError.style.color = "#0080AA";
            } else if (!specialCharRegex.test(resetPassword.value)) {
                passwordError.textContent = "Password must contain at least one special character (!@#$%^&*(),.?\":{}|<>)";
                passwordError.style.color = "#0080AA";
            } else if (specialCharRegex.test(resetPassword.value) 
                && (numberRegex.test(resetPassword.value)) 
                && (upperCaseRegex.test(resetPassword.value))) {
                passwordError.textContent = "";
            }
        });

        // Apply input listener for confirmPassword with multiple conditions 
        confirmResetPassword.addEventListener('input', () => {
            // If the values do match, ensure password requirements are met 
            if (!upperCaseRegex.test(confirmResetPassword.value)) {
                passwordError.textContent = "Password must contain at least one Uppercase letter"
                passwordError.style.color = "#FF0000";
            } else if (!numberRegex.test(confirmResetPassword.value)) {
                passwordError.textContent = "Password must contain at least one number (0-9)";
                passwordError.style.color = "#FF0000";
            } else if  (!specialCharRegex.test(confirmResetPassword.value)) {
                passwordError.textContent = "Password must contain at least one special character (!@#$%^&*(),.?\":{}|<>)";
                passwordError.style.color = "#FF0000";
            } else {
                passwordError.textContent = "";
            }

            // If the values do not match
            if (resetPassword.value !== confirmResetPassword.value) {
                passwordError.textContent = "Passwords do not match";
                passwordError.style.color = "#FF0000";
            } 
        });

    }

    /**
     * Account Form Validation on Submit
     * Validates all fields on submit with similar logic to real time validation
     * Prevents form submission if any field fails validation and provides generalized user feedback
     */
    if (accountForm) {
        accountForm.addEventListener('submit', (event) => { 
            const firstNameInput = document.getElementById("first-name");
            const lastNameInput = document.getElementById("last-name");
            const usernameInput = document.getElementById("username");
            const emailInput = document.getElementById("email");
            const usernameValue = usernameInput.value.trim(); // Store trimmed username value for reuse in multiple validations
            const nameRegex = /^[a-zA-Z'-]+$/; // Only letters allowed
            const usernameRegex = /^[a-zA-Z0-9_-]+$/; // Letters, numbers, underscores, and hyphens allowed
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Basic email format validation
            const usernameMin = 3;
            const usernameMax = 20;
            const emailMax = 100;
            const errorMessage = document.getElementById("error-message");

            // Validate Form Inputs Individually
            // Validate First Name only contains accepted characters
            if (!nameRegex.test(firstNameInput.value.trim())) {
                event.preventDefault();
                errorMessage.textContent = "First name can only contain letters, hyphens or apostrophes.";
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
                firstNameInput.focus();
            }

            // Validate Last Name only contains accepted charaters
            if (!nameRegex.test(lastNameInput.value.trim())) {
                event.preventDefault();
                errorMessage.textContent = "Last name can only contain letters, hyphens, or apostrophes.";
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
                lastNameInput.focus();
            }

            // Validate Username
            // First, check if username value is empty
            if (usernameValue === "") {
                event.preventDefault();
                errorMessage.textContent = "Username cannot be empty.";
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
                usernameInput.focus();
            }

            // Implement fetch call for real time username validation
            // Call on blur or input event like password above

            // Next, check if username contains only allowed characters
            if (!usernameRegex.test(usernameValue)) {
                event.preventDefault();
                errorMessage.textContent = "Username can only contain letters, numbers, underscores, and hyphens.";
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
                usernameInput.focus();
            }

            // Last, place bounds on username length (e.g., 3-20 characters)
            // Helps prevent usernames that could cause issues (i.e. buffer overflow, database constraints, etc.)
            if (usernameValue.length < usernameMin || usernameValue.length > usernameMax) {
                event.preventDefault();
                errorMessage.textContent = "Username must be between 3 and 20 characters long.";
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
                usernameInput.focus();
            }

            // Validate Email 
            // Basic email format (HTML has type="email", extra validation added here)
            if (!emailRegex.test(emailInput.value.trim())) {
                event.preventDefault();
                errorMessage.textContent = "Please enter a valid email address.";
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
                emailInput.focus();
            }

            // Add length bounds to email address
            // Place a buffer for similar precautions as username
            if (emailInput.value.trim().length > emailMax) {
                event.preventDefault();
                errorMessage.textContent = "Email address is too long.";
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
                emailInput.focus();
            }

            // Validate Passwords on Submit 
            // Prevent Empty Strings 
            if (passwordInput.value === "" || confirmPasswordInput.value === "") {
                event.preventDefault();
                errorMessage.textContent = "Password cannot be empty.";
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
                passwordInput.focus();
            }
            
            // Bounds check again (buffer overflow safeguard)
            if (passwordInput.value.length > passwordMax 
            || passwordInput.value.length < passwordMin
            || confirmPasswordInput.value.length > passwordMax
            || confirmPasswordInput.value.length < passwordMin) {
                event.preventDefault();
                errorMessage.textContent = "Password must be between 12 and 20 characters.";
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
                passwordInput.focus();
            }   

            // Confirm formatting for both password and confirm password
            if (!upperCaseRegex.test(passwordInput.value) 
            || !numberRegex.test(passwordInput.value)
            || !specialCharRegex.test(passwordInput.value)) {
                event.preventDefault();
                errorMessage.textContent = `Password must contain at least one Uppercase character, 
                                            one number (0-9), and one special character(!@#$%^&*(),.?\":{}|<>)`;
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
            }

            // Lastly, ensure passwords match
            if (confirmPasswordInput.value !== passwordInput.value) {
                event.preventDefault();
                errorMessage.textContent = "Passwords do not match";
                errorMessage.style.color = "#FF0000";
                errorMessage.style.fontWeight = "400";
            } 
        });
    /**================================================================================
     * Input Validation Script for PCC Food Pantry Account Creation and Login
     * Author: Billy Conard
     * Date: 04/26/2026
     * Overview: This script provides client-side validation for the account creation and 
     * login forms on the PCC Food Pantry website. It ensures that user inputs meet specified 
     * criteria before allowing form submission, providing real-time password validation and 
     * graceful error handling to enhance user experience. 
     ==================================================================================*/
    /*
    * Login form validation - checks for empty fields and prevents submission if either field is empty
    * Provides user feedback through an error message and focuses the first empty field for correction
    */
    const signInForm = document.getElementById('login-form');
    if (signInForm) {
        signInForm.addEventListener('submit', (event) => {
            const userInput = document.getElementById("username");
            const passwordInput = document.getElementById("password");
            const loginError = document.getElementById("error-message");

            // Prevent form submission if either field is empty and alert the user
            if (userInput.value.trim() === "" || passwordInput.value.trim() === "") {
                    event.preventDefault(); // Prevent form submission for validation
                    loginError.textContent = "Invalid Inputs. Please Try Again.";
                    loginError.style.color = "#FF0000";
                    loginError.style.fontWeight = "400";
                    userInput.focus();
                    userInput.addEventListener("input", () => {
                        loginError.textContent = "";
                    });
            }     
        });
    }

    /*
    * Create Account Form Validation
    * Validates all fields on account form 
    * Uses industry standard expressions for accepted Regex values 
    * Implements accepted character and length validations
    * Includes real time password validation 
    */
    const accountForm = document.querySelector(".account-form");

    /*
    * Real Time Password Validation Logic
    * Checks for password requirements as the user types the original password
    * Validates the confirm password field in real time against the validated password field
    */
    const passwordInput = document.getElementById("password");
    const confirmPasswordInput = document.getElementById("confirm-password");
    const passwordError = document.getElementById("error-message");
    const specialCharRegex = /[!@#$%^&*(),.?":{}|<>]/; // Regular expression to check for special characters
    const numberRegex = /\d/; // Regular expression to check for numbers
    const upperCaseRegex = /[A-Z]/; // Regular expression to check for upper case letters
    const passwordMin = 12;
    const passwordMax = 20;

    /**
     * Adds real time validation on the two password fields 
     * Checks for password complexity and length requirements on the original password 
     * Checks for matching values between the original and confirm password fields
     * Provides specific feedback on which requirement(s) is not met 
     */
    if (passwordInput && confirmPasswordInput) {
        // Apply input listener to passwordInput first 
        passwordInput.addEventListener('input', () => {
            if (passwordInput.value == "") {
                passwordError.textContent = "";
            } else if (passwordInput.value.length < passwordMin) { // Special Formatting Check - Start with length then characters
                passwordError.textContent = `Passwords must be between 12 and 20 characters, containing at least 
                                            one Uppercase letter, one number (0-9), and one special character (!@#$%^&*(),.?\":{}|<>)`;
                passwordError.style.color = "#0080AA";
            } else if (passwordInput.value.length > passwordMax) {
                passwordError.textContent = "Password cannot exceed 20 characters";
                passwordError.style.color = "#0080AA";
            } else if (!upperCaseRegex.test(passwordInput.value)) {
                passwordError.textContent = "Password must contain at least one Uppercase letter";
                passwordError.style.color = "#0080AA";
            } else if (!numberRegex.test(passwordInput.value)) {
                passwordError.textContent = "Password must contain at least one number (0-9)";
                passwordError.style.color = "#0080AA";
            } else if (!specialCharRegex.test(passwordInput.value)) {
                passwordError.textContent = "Password must contain at least one special character (!@#$%^&*(),.?\":{}|<>)";
                passwordError.style.color = "#0080AA";
            } else if (specialCharRegex.test(passwordInput.value) 
                && (numberRegex.test(passwordInput.value)) 
                && (upperCaseRegex.test(passwordInput.value))) {
                passwordError.textContent = "";
            }
        });

        // Apply input listener for confirmPassword with multiple conditions 
        confirmPasswordInput.addEventListener('input', () => {
            // If the values do match, ensure password requirements are met 
            if (confirmPasswordInput.value === passwordInput.value) {
                if (!upperCaseRegex.test(confirmPasswordInput.value)) {
                    passwordError.textContent = "Password must contain at least one Uppercase letter"
                    passwordError.style.color = "#FF0000";
                } else if (!numberRegex.test(confirmPasswordInput.value)) {
                    passwordError.textContent = "Password must contain at least one number (0-9)";
                    passwordError.style.color = "#FF0000";
                } else if  (!specialCharRegex.test(confirmPasswordInput.value)) {
                    passwordError.textContent = "Password must contain at least one special character (!@#$%^&*(),.?\":{}|<>)";
                    passwordError.style.color = "#FF0000";
                } else {
                    passwordError.textContent = "";
                }
            }

            // If the values do not match
            if (confirmPasswordInput.value !== passwordInput.value) {
                passwordError.textContent = "Passwords do not match";
                passwordError.style.color = "#FF0000";
            } 
        });
    }

    /**
     * Account Form Validation on Submit
     * Validates all fields on submit with similar logic to real time validation
     * Prevents form submission if any field fails validation and provides generalized user feedback
     */
    if (accountForm) {
        accountForm.addEventListener('submit', (event) => { 
            const firstNameInput = document.getElementById("first-name");
            const lastNameInput = document.getElementById("last-name");
            const usernameInput = document.getElementById("username");
            const emailInput = document.getElementById("email");
            const usernameValue = usernameInput.value.trim(); // Store trimmed username value for reuse in multiple validations
            const nameRegex = /^[a-zA-Z'-]+$/; // Only letters allowed
            const usernameRegex = /^[a-zA-Z0-9_-]+$/; // Letters, numbers, underscores, and hyphens allowed
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Basic email format validation
            const usernameMin = 3;
            const usernameMax = 20;
            const emailMax = 100;
            const errorMessage = document.getElementById("error-message");

            // Validate Form Inputs Individually
            // Validate First Name only contains accepted characters
            if (!nameRegex.test(firstNameInput.value.trim())) {
                event.preventDefault();
                errorMessage.textContent = "First name can only contain letters, hyphens or apostrophes.";
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
                firstNameInput.focus();
            }

            // Validate Last Name only contains accepted charaters
            if (!nameRegex.test(lastNameInput.value.trim())) {
                event.preventDefault();
                errorMessage.textContent = "Last name can only contain letters, hyphens, or apostrophes.";
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
                lastNameInput.focus();
            }

            // Validate Username
            // First, check if username value is empty
            if (usernameValue === "") {
                event.preventDefault();
                errorMessage.textContent = "Username cannot be empty.";
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
                usernameInput.focus();
            }

            // Implement fetch call for real time username validation
            // Call on blur or input event like password above

            // Next, check if username contains only allowed characters
            if (!usernameRegex.test(usernameValue)) {
                event.preventDefault();
                errorMessage.textContent = "Username can only contain letters, numbers, underscores, and hyphens.";
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
                usernameInput.focus();
            }

            // Last, place bounds on username length (e.g., 3-20 characters)
            // Helps prevent usernames that could cause issues (i.e. buffer overflow, database constraints, etc.)
            if (usernameValue.length < usernameMin || usernameValue.length > usernameMax) {
                event.preventDefault();
                errorMessage.textContent = "Username must be between 3 and 20 characters long.";
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
                usernameInput.focus();
            }

            // Validate Email 
            // Basic email format (HTML has type="email", extra validation added here)
            if (!emailRegex.test(emailInput.value.trim())) {
                event.preventDefault();
                errorMessage.textContent = "Please enter a valid email address.";
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
                emailInput.focus();
            }

            // Add length bounds to email address
            // Place a buffer for similar precautions as username
            if (emailInput.value.trim().length > emailMax) {
                event.preventDefault();
                errorMessage.textContent = "Email address is too long.";
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
                emailInput.focus();
            }

            // Validate Passwords on Submit 
            // Prevent Empty Strings 
            if (passwordInput.value === "" || confirmPasswordInput.value === "") {
                event.preventDefault();
                errorMessage.textContent = "Password cannot be empty.";
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
                passwordInput.focus();
            }
            
            // Bounds check again (buffer overflow safeguard)
            if (passwordInput.value.length > passwordMax 
            || passwordInput.value.length < passwordMin
            || confirmPasswordInput.value.length > passwordMax
            || confirmPasswordInput.value.length < passwordMin) {
                event.preventDefault();
                errorMessage.textContent = "Password must be between 12 and 20 characters.";
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
                passwordInput.focus();
            }   

            // Confirm formatting for both password and confirm password
            if (!upperCaseRegex.test(passwordInput.value) 
            || !numberRegex.test(passwordInput.value)
            || !specialCharRegex.test(passwordInput.value)) {
                event.preventDefault();
                errorMessage.textContent = `Password must contain at least one Uppercase character, 
                                            one number (0-9), and one special character(!@#$%^&*(),.?\":{}|<>)`;
                errorMessage.style.color = "#0080AA";
                errorMessage.style.fontWeight = "400";
            }

            // Lastly, ensure passwords match
            if (confirmPasswordInput.value !== passwordInput.value) {
                event.preventDefault();
                errorMessage.textContent = "Passwords do not match";
                errorMessage.style.color = "#FF0000";
                errorMessage.style.fontWeight = "400";
            } 
        })}
    }


})