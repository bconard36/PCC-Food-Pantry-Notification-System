/**===================================================================================
 * Input Validation Script for PCC Food Pantry Account Creation and Login
 * Author: Billy Conard
 * Date: 04/24/2026
 * Overview: This script provides client-side validation for the account creation and 
 * login forms. It has been updated to send asynchronous POST requests to the backend 
 * API to handle user registration and authentication dynamically.
 ===================================================================================*/

// ==========================================
// Login Form Submission & Validation
// ==========================================
const loginForm = document.getElementById('login-form'); 

if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault(); // Prevent standard form submission

        const usernameInput = document.getElementById("username");
        const passwordInput = document.getElementById("password");

        if (usernameInput.value.trim() === "" || passwordInput.value.trim() === "") {
            alert("Please enter both username and password.");
            usernameInput.focus();
            return false;
        }

        try {
            const response = await fetch('http://localhost:3000/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: usernameInput.value.trim(),
                    password: passwordInput.value
                })
            });

            const data = await response.json();

            if (response.ok && data.success) {
                // If login is successful, redirect to the dashboard
                window.location.href = 'notifications-review.html';
            } else {
                alert(data.error || "Login failed. Please check your credentials.");
            }
        } catch (error) {
            console.error("Login API Error:", error);
            alert("Unable to connect to the server. Please try again later.");
        }
    });
}

// ==========================================
// Account Creation Form Submission
// ==========================================
const accountForm = document.querySelector('.account-form');

if (accountForm) {
    accountForm.addEventListener('submit', async (event) => { 
        event.preventDefault(); // Prevent standard form submission

        const firstNameInput = document.getElementById("first-name");
        const lastNameInput = document.getElementById("last-name");
        const usernameInput = document.getElementById("username");
        const emailInput = document.getElementById("email");
        const passwordInput = document.getElementById("password");
        const confirmPasswordInput = document.getElementById("confirm-password");
        
        const nameRegex = /^[a-zA-Z'-]+$/; // Only letters allowed

        // Validate Names
        if (!nameRegex.test(firstNameInput.value.trim())) {
            alert("First name can only contain letters.");
            firstNameInput.focus();
            return false;
        }

        if (!nameRegex.test(lastNameInput.value.trim())) {
            alert("Last name can only contain letters.");
            lastNameInput.focus();
            return false;
        }

        // Validate Passwords Match
        if (passwordInput.value !== confirmPasswordInput.value) {
            alert("Passwords do not match!");
            confirmPasswordInput.focus();
            return false;
        }

        try {
            // Send payload to Registration API
            const response = await fetch('http://localhost:3000/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    firstName: firstNameInput.value.trim(),
                    lastName: lastNameInput.value.trim(),
                    username: usernameInput.value.trim(),
                    email: emailInput.value.trim(),
                    password: passwordInput.value
                })
            });

            const data = await response.json();

            if (response.ok && data.success) {
                alert("Account created successfully! Redirecting to login...");
                // Send user back to the login page to sign in
                window.location.href = 'index.html';
            } else {
                alert(data.error || "Failed to create account.");
            }
        } catch (error) {
            console.error("Registration API Error:", error);
            alert("Unable to connect to the server. Please try again later.");
        }
    });
}