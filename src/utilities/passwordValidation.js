/**================================================================================
 * passwordValidation.js 
 * Author: Billy Conard 
 * Date: 05/26/26
 * Overview: This file contains the validatePassword function used for server-side password validation.
 * Validates password length, complexity requirements (uppercase, number, special character), and confirmation match. 
 ================================================================================*/

// Store constants used for password testing 
const passwordLength = {
    min: 12,
    max: 20
};

const specialCharRegex = /[!@#$%^&*(),.?":{}|<>]/; // Regular expression to check for special characters
const numberRegex = /\d/; // Regular expression to check for numbers
const upperCaseRegex = /[A-Z]/; // Regular expression to check for upper case letters

/**
 * Validates password complexity, length, and confirmation match
 */
const validatePassword = (password, confirmPassword) => {

    if (!password || password.length === 0) {
        return {
            valid: false,
            error: "Password may not be empty."
        };
    }

    if (password.length < passwordLength.min) {
        return { 
            valid: false,
            error: "Password must be at least 12 characters."
        };
    }

    if (password.length > passwordLength.max) {
        return {
            valid: false,
            error: "Password cannot exceed 20 characters."
        };
    }

    if (!specialCharRegex.test(password)) {
        return {
            valid: false,
            error: "Password must contain at least one special character."
        };
    }

    if (!numberRegex.test(password)) {
        return {
            valid: false,
            error: "Password must contain at least one number."
        };
    }

    if (!upperCaseRegex.test(password)) {
        return {
            valid: false,
            error: "Password must contain at least one upper case character."
        };
    }

    if (password !== confirmPassword) {
        return {
            valid: false,
            error: "Passwords do not match."
        };
    }

    return {
        valid: true,
        error: null
    };
};

module.exports = { validatePassword };