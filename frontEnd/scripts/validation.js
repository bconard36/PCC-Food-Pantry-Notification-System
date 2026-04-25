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
// Name Input Validation
const accountForm = document.querySelector('.account-form');
if (accountForm) {
    accountForm.addEventListener('submit', (event) => { 
        const firstNameInput = document.getElementById("first-name");
        const lastNameInput = document.getElementById("last-name");
        const usernameInput = document.getElementById("username");
        const emailInput = document.getElementById("email");
        const passwordInput = document.getElementById("password");
        const confirmPasswordInput = document.getElementById("confirm-password");
        const nameRegex = /^[a-zA-Z'-]+$/; // Only letters allowed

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

        // Validate Other Inputs Here
    });
}