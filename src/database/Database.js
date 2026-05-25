/**================================================================================
 * Database.js
 * Author: Billy Conard
 * Date: 04/30/2026
 * Overview: This file defines the Database class, which establishes a connection
 * to the database using credentials stored in a .env file. It also includes methods for 
 * interacting with the database, such as adding new users.
 * 
 * Parameterized queries are used to protect against SQL injection and 
 * maintain data integrity. Passwords are securely stored as hashes, and 
 * plain text passwords are never stored. 
 =================================================================================*/
// Store DB credentials in a .env file and require module
const path = require("path");
require('dotenv').config({ path: path.join(__dirname, "..", ".env")});

/**
 * Database class constructor to manage database connections 
 * This class uses the mssql module to connect to a SQL Server database
 * and provides methods for adding users and fetching user data 
 * The connection is established and shared across methods 
 */
module.exports = class Database {
    constructor() {
        // Use the constructor to intialize a connection 
        this.sql = require('mssql');
        this.pool = this.sql.connect({
            server: process.env.DB_SERVER,
            database: process.env.DB_NAME,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            options: {
                enableArithAbort: true,
                trustServerCertificate: true,
                encrypt: false
            }
        });
    }

    /**
     * Adds a new user to the database 
     * @param {Object} newUser - The user object containing user details
     * @returns {Promise} - A promise that resolves when the user is added successfully 
     * This method uses parameterized queries to prevent SQL injection and ensure data integrity  
     */
    async addUser(newUser) {
        try {
            let pool = await this.pool;
            let request = await pool.request()
                            .input("Username", this.sql.NVARCHAR(50), newUser.username)
                            .input("FirstName", this.sql.NVARCHAR(50), newUser.firstName)
                            .input("LastName", this.sql.NVARCHAR(50), newUser.lastName)
                            .input("Email", this.sql.NVARCHAR(255), newUser.email)
                            .input("PasswordHash", this.sql.NVARCHAR(255), newUser.hashedPassword)
                            .input("Role", this.sql.NVARCHAR(20), newUser.role)
                            .query("INSERT INTO Users (Username, FirstName, LastName, Email, PasswordHash, Role) VALUES (@Username, @FirstName, @LastName, @Email, @PasswordHash, @Role);");
            return request;
        } catch (err) {
            console.error("DB Insert Error:", err);
            throw err;
        }
    }

    /**
     * Fetches a user from the database by username or email
     * @param {string} key - The username or email to search for
     * @returns {Promise} - A promise that resolves to the user record if found, or null if not found
     * This method uses parameterized queries to prevent SQL injection and ensure data integrity  
     */
    async fetchUser(key) {
        try {
            let sql = this.sql;
            let pool = await this.pool;
            let records = await pool.request()
                .input('key', sql.NVARCHAR(50), key)
                .query('SELECT * FROM Users WHERE username = @key'); // Change from SELECT * to specific columns 
            return records.recordset;
        } catch (err) {
            console.error(err);
            throw err;
        }
    }

    /**
     * Checks if a user exists in the database by username
     * @param {string} username - The username to search for 
     * @returns {Promise} - A promise that resolves to the user record if found, or null if not found
     * This method uses parameterized queries to prevent SQL injection and ensure data integrity 
     */
    async checkUser(username) {
        try {
            let sql = this.sql;
            let pool = await this.pool;
            let records = await pool.request()
                .input('Username', sql.NVARCHAR(50), username)
                .query('SELECT FirstName, Username, Role, PasswordHash FROM Users WHERE Username = @Username');
            return records.recordset;
        } catch (err) {
            console.error(err);
            throw err;
        }
    }

      /**
     * Checks if a user exists in the database by email
     * @param {string} email - The email to search for 
     * @returns {Promise} - A promise that resolves to the user record if found, or null if not found
     * This method uses parameterized queries to prevent SQL injection and ensure data integrity 
     */
    async checkEmail(email) {
        try {
            let sql = this.sql;
            let pool = await this.pool;
            let records = await pool.request()
                .input('Email', sql.NVARCHAR(255), email)
                .query('SELECT FirstName, Email, Role, PasswordHash FROM Users WHERE Email = @Email')
            return records.recordset;
        } catch (err) {
            console.error(err);
            throw (err);
        }
    }
}