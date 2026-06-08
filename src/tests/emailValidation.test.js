/**================================================================================
 * emailValidation.test.js
 * Author: Billy Conard 
 * Date: 06/08/26
 * Overview: This file contains Jest unit tests for the validateEmail function. 
 * Tests cover email format and length requirements.  
 ================================================================================*/

const { validateEmail } = require("../utilities/emailValidation");

describe("validateEmail", () => {

    /*
     * Valid Input Tests 
     * Three different valid formats and lengths
     * One at the exact character length limit 
    */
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

    /*
     * Invalid Input Tests 
     * Two invalid formats
     * Two invalid lengths: 
     *      - One at exactly one character over the length limit
     *      - One exceeding the length limit by multiple characters 
    */
    test.each([
        ["bademailformat.co", "Invalid email format."],
        ["reallyB@dform@t@invalid.com", "Invalid email format."],
        ["thisEmailIsWayyyyyyyyyyyyyyyyyyyyyyyyyyyyyyToooooooooooooooooooooooooooooLooooooooooooooooooooooooooooong@gmail.com",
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