/**============================================
 * Input Validation Script for PCC Food Pantry Account Creation and Login
 * Author: Billy Conard
 * Date: 04/24/2026
 * Overview: This script provides client-side validation for the account creation and login forms on the PCC Food Pantry website. 
 * It ensures that user inputs meet specified criteria before allowing form submission, enhancing user experience and reducing server load.
 ============================================*/
 // Login Form Validation 
 const loginForm = document.getElementById('login-form'); 

 if (loginForm) {
     loginForm.addEventListener('submit', (event) => {
        const usernameInput = document.getElementById("username");
        const passwordInput = document.getElementById("password");

        // Prevent form submission if either field is empty and alert the user
        if (usernameInput.value.trim() === "" || passwordInput.value.trim() === "") {
                event.preventDefault(); // Prevent form submission for validation
                alert("Please enter both username and password.");
                usernameInput.focus();
                return false;
        }
    });
}

// Account Creation Form Validation
const accountForm = document.querySelector('.account-form');
// Real time password match validation for confirm password field
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirm-password");
const passwordError = document.getElementById("password-error");

if (passwordInput && confirmPasswordInput) {
    confirmPasswordInput.addEventListener('input', () => {
        if (confirmPasswordInput.value !== passwordInput.value) {
            if (passwordError) {
                passwordError.textContent = "Passwords do not match.";
                passwordError.style.color = "red";
            }
        }

        // Clear the error message if passwords match to provide real-time feedback to the user
        if (confirmPasswordInput.value === passwordInput.value) {
            if (passwordError) {
                passwordError.style.display = "none";
            } 
        }

        // Once matched, if a user backspaces and causes a mismatch again, show the error message again
         if (confirmPasswordInput.value !== passwordInput.value) {
            if (passwordError) {
                passwordError.style.display = "block";
            }
        }
    });
}


// Submit event listener for account creation form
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
        // Validate First Name
        if (!nameRegex.test(firstNameInput.value.trim())) {
            event.preventDefault();
            alert("First name can only contain letters.");
            firstNameInput.focus();
            return false;
        }

        // Validate Last Name
        if (!nameRegex.test(lastNameInput.value.trim())) {
            event.preventDefault();
            alert("Last name can only contain letters.");
            lastNameInput.focus();
            return false;
        }

        // Validate Username
        // Validations for username can be added here (e.g., length, allowed characters)
        // First, check if username value is empty
        if (usernameValue === "") {
            event.preventDefault();
            alert("Username cannot be empty.");
            usernameInput.focus();
            return false;
        }

        // Next, check if username contains only allowed characters
        if (!usernameRegex.test(usernameValue)) {
            event.preventDefault();
            alert("Username can only contain letters, numbers, underscores, and hyphens.");
            usernameInput.focus();
            return false;
        }

        // Last, place bounds on username length (e.g., 3-20 characters)
        // Helps prevent usernames that could cause issues (i.e. buffer overflow, database constraints, etc.)
        if (usernameValue.length < 3 || usernameValue.length > 20) {
            event.preventDefault();
            alert("Username must be between 3 and 20 characters long.");
            usernameInput.focus();
            return false;
        }

        // Validate Email 
        // Basic email format (HTML has type="email", extra validation added here)
        if (!emailRegex.test(emailInput.value.trim())) {
            event.preventDefault();
            alert("Please enter a valid email address.");
            emailInput.focus();
            return false;
        }

        // Add length bounds to email address
        // Place a buffer of 100 characters for similar precautions as username
        if (emailInput.value.trim().length > 100) {
            event.preventDefault();
            alert("Email address is too long.");
            emailInput.focus();
            return false;
        }
        
    });
}