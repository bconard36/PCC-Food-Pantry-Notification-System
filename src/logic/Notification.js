/**
 * @file Notification.js
 * @overview Defines the Notification class, representing a sent message entity.
 */

/**
 * Class representing a Notification log.
 */
module.exports = class Notification {
    /**
     * @param {number} id - Notification ID
     * @param {number} sendUserId - Foreign Key to User
     * @param {string} subject - Email Subject line
     * @param {Date} dateSent - Timestamp of sending
     * @param {string} message - HTML message body
     * @param {number} subscriberCount - Number of recipients
     * @param {string} firstName - Sender's first name
     * @param {string} lastName - Sender's last name
     * @param {string} templateName - Name of the template used
     */
    constructor(id, sendUserId, subject, dateSent, message, subscriberCount, firstName, lastName, templateName) {
        this.id = id;
        this.sendUserId = sendUserId;
        this.subject = subject;
        this.dateSent = dateSent;
        this.message = message;
        this.subscriberCount = subscriberCount;
        this.firstName = firstName;
        this.lastName = lastName;
        this.templateName = templateName;
    }

    /**
     * Formats the SQL datetime into a UI-friendly string.
     * @returns {string} Formatted date string
     */
    getFormattedDate() {
        const d = new Date(this.dateSent);
        const yyyy = d.getFullYear();
        const m = d.getMonth() + 1;
        const day = d.getDate();
        
        let hh = d.getHours();
        const mm = d.getMinutes().toString().padStart(2, '0');
        const ampm = hh >= 12 ? 'PM' : 'AM';
        
        hh = hh % 12;
        hh = hh ? hh : 12; 
        const paddedHour = hh.toString().padStart(2, '0');
        
        return `${yyyy}-${m}-${day}<br>${paddedHour}:${mm} ${ampm}`;
    }

    /**
     * Retrieves the sender's full name, falling back to ID if missing.
     * @returns {string} Staff Name
     */
    getStaffName() {
        if (this.firstName && this.lastName) {
            return `${this.firstName} ${this.lastName}`;
        }
        return `User ${this.sendUserId}`;
    }

    /**
     * Serializes the object into a DTO matching the exact expectations of the frontend UI.
     * @returns {Object} Data Transfer Object
     */
    toFrontendDTO() {
        return {
            id: `log-${this.id}`,
            datetime: this.getFormattedDate(),
            subject: this.subject || 'No Subject',
            template: this.templateName || null, 
            staff: this.getStaffName(), 
            sentTo: `${this.subscriberCount || 0} subs`,
            message: this.message || '<p>No message body.</p>'
        };
    }
}