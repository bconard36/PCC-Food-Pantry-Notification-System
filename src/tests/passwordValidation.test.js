/**================================================================================
 * passwordValidation.test.js
 * Author: Billy Conard 
 * Date: 06/08/26
 * Overview: This file contains Jest unit tests for the validatePassword function. 
 * Tests cover password length, complexity, and confirmation matching between requirements 
 ================================================================================*/

const { validatePassword } = require("../utilities/passwordValidation");

describe("validatePassword", () => {

    /* 
     * Valid Password Inputs 
     * Shows tests for exact minimum and maximum length values 
    */
    test.each([
        ["ValidPassword1!", "ValidPassword1!"],
        ["MinPassOk12!", "MinPassOk12!"],
        ["MaxPasswordStillOk1!", "MaxPasswordStillOk1!"],
    ])("valid password passes validation - %s", (password, confirm) => {
        const result = validatePassword(password, confirm);
        expect(result.valid).toBe(true);
        expect(result.error).toBeNull();
    });

    /* 
     * Invalid Password Inputs 
     * Tests for invalid lengths, missing required characters, empty and matching values 
    */
    test.each([
        ["Short1!", "Short1!", "Password must be at least 12 characters."],
        ["PasswordIsTooLong1234@!", "PasswordIsTooLong1234@!", "Password cannot exceed 20 characters."],
        ["NoSpecialChar12", "NoSpecialChar12", "Password must contain at least one special character."],
        ["NoNumberPassword!", "NoNumberPassword!", "Password must contain at least one number."],
        ["alllowercase1!", "alllowercase1!", "Password must contain at least one upper case character."],
        ["", "", "Password may not be empty."],
        ["TestPassword1!", "TestPassword2!", "Passwords do not match."],
    ])("invalid password fails validation - %s", (password, confirm, expectedError) => {
        const result = validatePassword(password, confirm);
        expect(result.valid).toBe(false);
        expect(result.error).toBe(expectedError);
    });
});