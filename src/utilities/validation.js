/**
 * Author: Nelson Jeffers
 * Date: 5/22/2026
 * This Javascript file validates the notification form inputs
 * 
 * @param {string} subject
 * @param {string} message
 * @returns {{ valid: boolean, error: string|null}}
 */

function validateNotification(subject, message) {
    
    const strippedMessage = message.replace(/<[^>]*>/g, '').trim();

    if(!subject || !subject.trim()) {
        return {
            valid: false,
            error: "Subject cannot be blank."
        };
    }

    if (!strippedMessage) {
        return {
            valid: false,
            error: "Message cannot be blank."
        };
    }

    return {
        valid: true,
        error: null
    };
}

module.exports = {
    validateNotification
};