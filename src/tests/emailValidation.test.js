const { validateEmail } = require("../utilities/emailValidation");

describe("validateEmail", () => {

    test.each([
        ["valid_email@hotmail.com"],
        ["anotherValid1@domain.co.uk"],
        ["lets.try.three@earthlink.net"],
        ["thisTestEmailAddressWillBeExactly100CharactersLongToTestTheProperLengthOfAnEmailAddress@okdomain.com"]
    ])("valid email passes validation - %s", (email) => {
        const result = validateEmail(email);
        expect(result.valid).toBe(true);
        expect(result.error).toBeNull();
    });

    test.each([
        ["bademailformat.co", "Invalid email format."],
        ["reallyB@dform@t@invalid.com", "Invalid email format."],
        ["thisEmailIsWayyyyyyyyyyyyyyyyToooooooooooooooooooooooooooooLooooooooooooooooooooooooooooong@gmail.com",
            "Email address is too long."
        ],
        ["thissTestEmailAddressWillBeExactly101CharactersLongToTestTheProperLengthOfAnEmailAddress@mydomain.com",
            "Email address is too long."
        ]
    ])("invalid email address fails validation - %s", (email, expectedError) => {
        const result = validateEmail(email);
        expect(result.valid).toBe(false);
        expect(result.error).toBe(expectedError);
    });
});