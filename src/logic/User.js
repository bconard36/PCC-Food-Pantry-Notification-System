/**==================================================================================
 * User.js
 * Author: Billy Conard
 * Date: 04/30/2026
 * Overview: This file defines the User class, which represents a user account. 
 * It receives validated form data from the createAccount POST route and 
 * stores user credentials, including a hashed password.
 ===================================================================================*/
/**
 * User class constructor to represent a user account 
 * This class is used to create user objects that can be added and retrieved from the database 
 * Only validated and sanitized data should be passed to this class, and only password hashes are stored 
 */
module.exports = class User {
    constructor(firstName, lastName, username, email, hashedPassword, role) { // Only pass hashed password
        this.firstName = firstName;
        this.lastName = lastName;
        this.username = username;
        this.email = email;
        this.hashedPassword = hashedPassword;
        this.role = role;
    }
}