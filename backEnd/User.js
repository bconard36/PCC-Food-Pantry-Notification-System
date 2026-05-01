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

