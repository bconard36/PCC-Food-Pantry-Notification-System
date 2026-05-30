const { validateNotification } = require("../utilities/validation");

describe('validateNotification', () => {

    test('valid subject and message passes validation', () => {
        const result = validateNotification(
            'Hello',
            '<p>World</p>'
        );

        expect(result.valid).toBe(true);
        expect(result.error).toBeNull();
    });

    test('blank subject fails validation', () => {
        const result = validateNotification(
            '',
            '<p>Hello World</p>'
        );

        expect(result.valid).toBe(false);
        expect(result.error).toBe('Subject cannot be blank.');
    });

    test('white space subject fails validation', () => {
        const result = validateNotification(
            '   ',
            '<p>Hello World</p>'
        );

        expect(result.valid).toBe(false);
        expect(result.error).toBe('Subject cannot be blank.');
    });

    test('blank message fails validation', () => {
        const result = validateNotification(
            'Hello World',
            ''
        );

        expect(result.valid).toBe(false);
        expect(result.error).toBe('Message cannot be blank.');
    });

    test('empty message HTML fails validation', () => {
        const result = validateNotification(
            'Hello World',
            '<p><br></p>'
        );

        expect(result.valid).toBe(false);
        expect(result.error).toBe('Message cannot be blank.');
    });

});