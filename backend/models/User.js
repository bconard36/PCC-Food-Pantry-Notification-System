/**
 * @file User.js
 * @overview Defines the User class, representing an application user account.
 */

/**
 * Class representing an internal System User.
 */
module.exports = class User {
    /**
     * @param {string} firstName - User's first name
     * @param {string} lastName - User's last name
     * @param {string} username - Unique login handle
     * @param {string} email - Contact email address
     * @param {string} hashedPassword - Secure bcrypt hash
     * @param {string} role - Authorization level (e.g., 'Staff', 'Admin')
     */
    constructor(firstName, lastName, username, email, hashedPassword, role) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.username = username;
        this.email = email;
        this.hashedPassword = hashedPassword;
        this.role = role;
    }
}