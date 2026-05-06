/**================================================================================
 * UserController.js
 * Overview: Handles business logic for user registration and login.
 * Utilizes bcrypt to hash passwords securely.
 =================================================================================*/
const User = require('../models/User');
const bcrypt = require('bcrypt'); // Requires: npm install bcrypt

module.exports = class UserController {
    constructor(database) {
        this.database = database;
    }

    async register(req, res) {
        try {
            const { firstName, lastName, username, email, password } = req.body;
            
            // Validate user doesn't already exist
            const existingUser = await this.database.checkUser(username);
            if (existingUser.length > 0) {
                return res.status(409).json({ error: "Username already exists" });
            }

            // Hash the password with a salt round of 10
            const hashedPassword = await bcrypt.hash(password, 10);
            
            // Assign 'Admin' or 'Staff' role by default for now
            const newUser = new User(firstName, lastName, username, email, hashedPassword, 'Staff');
            
            await this.database.addUser(newUser);
            res.status(201).json({ success: true, message: "Account successfully created" });

        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Failed to create account" });
        }
    }

    async login(req, res) {
        try {
            const { username, password } = req.body;
            
            // Fetch user from DB
            const records = await this.database.checkUser(username);
            if (records.length === 0) {
                return res.status(401).json({ error: "Invalid username or password" });
            }

            const userRecord = records[0];
            
            // Compare the plaintext password to the stored hash
            const isMatch = await bcrypt.compare(password, userRecord.PasswordHash);
            
            if (isMatch) {
                // Future expansion: Return a JWT token here
                res.json({ 
                    success: true, 
                    message: "Login successful",
                    user: { username: userRecord.Username, role: userRecord.Role }
                });
            } else {
                res.status(401).json({ error: "Invalid username or password" });
            }
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Error during login process" });
        }
    }
}