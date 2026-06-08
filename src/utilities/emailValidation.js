/**================================================================================
 * emailValidation.js 
 * Author: Billy Conard 
 * Date: 06/08/2026
 * Overview: This file contains the validateEmail function used for server-side email validation.
 * Validates email length and regex formatting requirements 
 ================================================================================*/

const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const maxLengthEmail = 100;

const validateEmail = (email) => {

    // Invalid Format
    if (!regexEmail.test(email)) {
        return {
            valid: false,
            error: "Invalid email format."
        }
    }

    // Too long 
    if (email.length > maxLengthEmail) {
        return {
            valid: false,
            error: "Email address is too long."
        }
    }

    // Valid Results 
    return {
        valid: true,
        error: null
    }
};

module.exports = { validateEmail };