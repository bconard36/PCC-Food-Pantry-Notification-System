/**================================================================================
 * passwordValidation.test.js
 * Author: Billy Conard 
 * Date: 05/26/26
 * Overview: This file contains Jest unit tests for the validatePassword function. 
 * Tests cover password length, complexity, and confirmation matching between requirements 
 ================================================================================*/

const { validatePassword } = require("../utilities/passwordValidation");

describe("validatePassword", () => {

    test("valid password passes validation", () => {
        const result = validatePassword("ValidPassword1!", "ValidPassword1!");
        expect(result.valid).toBe(true);
        expect(result.error).toBeNull();
    });

    test("password at minimum length passes validation", () => {
        const result = validatePassword("MinPassOk12!", "MinPassOk12!");
        expect(result.valid).toBe(true);
        expect(result.error).toBeNull();
    });

    test("password at maximum length passes validation", () => {
        const result = validatePassword("MaxPasswordStillOk1!", "MaxPasswordStillOk1!");
        expect(result.valid).toBe(true);
        expect(result.error).toBeNull();
    });

    test("password shorter than 12 characters fails validation", () => {
        const result = validatePassword("Short1!", "Short1!");
        expect(result.valid).toBe(false);
        expect(result.error).toBe("Password must be at least 12 characters.");
    });

    test("password longer than 20 characters fails validation", () => {
        const result = validatePassword("PasswordIsTooLong1234@!", "PasswordIsTooLong1234@!");
        expect(result.valid).toBe(false);
        expect(result.error).toBe("Password cannot exceed 20 characters.");
    });

    test("password missing special character fails validation", () => {
        const result = validatePassword("NoSpecialChar12", "NoSpecialChar12");
        expect(result.valid).toBe(false);
        expect(result.error).toBe("Password must contain at least one special character.");
    });

    test("password missing a number fails validation", () => {
        const result = validatePassword("NoNumberPassword!", "NoNumberPassword!");
        expect(result.valid).toBe(false);
        expect(result.error).toBe("Password must contain at least one number.");
    });

    test("password missing an upper case letter fails validation", () => {
        const result = validatePassword("alllowercase1!", "alllowercase1!");
        expect(result.valid).toBe(false);
        expect(result.error).toBe("Password must contain at least one upper case character.");
    });

    test("empty password fails validation", () => {
        const result = validatePassword("", "");
        expect(result.valid).toBe(false);
        expect(result.error).toBe("Password may not be empty.")
    })

    test("both password inputs must match", () => {
        const result = validatePassword("TestPassword1!", "TestPassword2!");
        expect(result.valid).toBe(false);
        expect(result.error).toBe("Passwords do not match.");
    });
});