/**
 * @file tableLoader.test.js
 * @overview Unit tests for the tableLoader utility functions used exclusively by notifications-review.ejs.
 */

const { parseLogDate, formatDateText } = require('../../frontEnd/public/scripts/tableLoader.js');

describe('TableLoader Logic Tests', () => {

    describe('parseLogDate()', () => {
        test('1. Should correctly parse an AM datetime string', () => {
            const date = parseLogDate('2026-4-20<br>08:30 AM');
            expect(date.getFullYear()).toBe(2026);
            expect(date.getMonth()).toBe(3); // 0-indexed, meaning April is 3
            expect(date.getDate()).toBe(20);
            expect(date.getHours()).toBe(8);
            expect(date.getMinutes()).toBe(30);
        });

        test('2. Should correctly parse a PM datetime string', () => {
            const date = parseLogDate('2026-4-15<br>02:45 PM');
            expect(date.getHours()).toBe(14); // 2 PM translates to 14:00
            expect(date.getMinutes()).toBe(45);
        });

        test('3. Should correctly handle 12:00 PM (noon)', () => {
            // Evaluates behavior with space separations instead of breaks
            const date = parseLogDate('2026-10-05 12:15 PM'); 
            expect(date.getHours()).toBe(12);
            expect(date.getMinutes()).toBe(15);
        });

        test('4. Should correctly handle 12:00 AM (midnight)', () => {
            const date = parseLogDate('2026-1-1<br>12:00 AM');
            expect(date.getHours()).toBe(0);
            expect(date.getMinutes()).toBe(0);
        });
    });

    describe('formatDateText()', () => {
        test('5. Should correctly format a valid Date object', () => {
            const date = new Date(2026, 3, 20); // April 20, 2026
            const formatted = formatDateText(date);
            expect(formatted).toBe('Apr 20, 2026');
        });

        test('6. Should return "None selected" for an invalid Date object', () => {
            const invalidDate = new Date('invalid');
            const formatted = formatDateText(invalidDate);
            expect(formatted).toBe('None selected');
        });

        test('7. Should return "None selected" for null or undefined', () => {
            expect(formatDateText(null)).toBe('None selected');
            expect(formatDateText(undefined)).toBe('None selected');
        });
    });
});