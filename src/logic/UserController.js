<<<<<<< HEAD
/**
 * @file UserController.js
 * @overview Handles business logic for user registration and login, including securely 
 * hashing passwords using bcrypt.
 */

const User = require('./User');
const bcrypt = require('bcrypt'); 

/**
 * Controller class for User Authentication.
 */
module.exports = class UserController {
    /**
     * @param {Object} database - The database instance
     */
    constructor(database) {
        this.database = database;
    }

    /**
     * Registers a new user account.
     * @param {Object} req - Express request containing user payload
     * @param {Object} res - Express response
     */
    async register(req, res) {
        try {
            const { firstName, lastName, username, email, password } = req.body;
            
            const existingUser = await this.database.checkUser(username);
            if (existingUser.length > 0) {
                return res.status(409).json({ error: "Username already exists" });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            const newUser = new User(firstName, lastName, username, email, hashedPassword, 'Staff');
            
            await this.database.addUser(newUser);
            res.status(201).json({ success: true, message: "Account successfully created" });

        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Failed to create account" });
        }
    }

    /**
     * Authenticates an existing user account.
     * @param {Object} req - Express request containing login credentials
     * @param {Object} res - Express response
     */
    async login(req, res) {
        try {
            const { username, password } = req.body;
            
            const records = await this.database.checkUser(username);
            if (records.length === 0) {
                return res.status(401).json({ error: "Invalid username or password" });
            }

            const userRecord = records[0];
            const isMatch = await bcrypt.compare(password, userRecord.PasswordHash);
            
            if (isMatch) {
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
=======
/**
 * @file UserController.js
 * @overview Handles business logic for user registration and login, including securely 
 * hashing passwords using bcrypt.
 */

const User = require('./User');
const bcrypt = require('bcrypt'); 

/**
 * Controller class for User Authentication.
 */
module.exports = class UserController {
    /**
     * @param {Object} database - The database instance
     */
    constructor(database) {
        this.database = database;
    }

    /**
     * Registers a new user account.
     * @param {Object} req - Express request containing user payload
     * @param {Object} res - Express response
     */
    async register(req, res) {
        try {
            const { firstName, lastName, username, email, password } = req.body;
            
            const existingUser = await this.database.checkUser(username);
            if (existingUser.length > 0) {
                return res.status(409).json({ error: "Username already exists" });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            const newUser = new User(firstName, lastName, username, email, hashedPassword, 'Staff');
            
            await this.database.addUser(newUser);
            res.status(201).json({ success: true, message: "Account successfully created" });

        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Failed to create account" });
        }
    }

    /**
     * Authenticates an existing user account.
     * @param {Object} req - Express request containing login credentials
     * @param {Object} res - Express response
     */
    async login(req, res) {
        try {
            const { username, password } = req.body;
            
            const records = await this.database.checkUser(username);
            if (records.length === 0) {
                return res.status(401).json({ error: "Invalid username or password" });
            }

            const userRecord = records[0];
            const isMatch = await bcrypt.compare(password, userRecord.PasswordHash);
            
            if (isMatch) {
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
>>>>>>> billy-c-sprint-2-sms
}