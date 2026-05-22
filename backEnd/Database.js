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

// Define a database class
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

    // Add User Method 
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

    // Fetch User
    async fetchUser(key) {
        try {
            let sql = this.sql;
            let pool = await this.pool;
            let records = await pool.request()
                .input('key', sql.NVARCHAR(50), key)
                .query('SELECT * FROM Users WHERE username = @key');
            return records.recordset;
        } catch (err) {
            console.error(err);
            throw err;
        }
    }

    // Validate Username
    async checkUser(username) {
        try {
            let sql = this.sql;
            let pool = await this.pool;
            let records = await pool.request()
                .input('Username', sql.NVARCHAR(50), username)
                .query('SELECT FirstName, Username, PasswordHash FROM Users WHERE Username = @Username');
            return records.recordset;
        } catch (err) {
            console.error(err);
            throw err;
        }
    }

    // Validate Email 
    async checkEmail(email) {
        try {
            let sql = this.sql;
            let pool = await this.pool;
            let records = await pool.request()
                .input('Email', sql.NVARCHAR(255), email)
                .query('SELECT FirstName, Email, PasswordHash FROM Users WHERE Email = @Email')
            return records.recordset;
        } catch (err) {
            console.error(err);
            throw (err);
        }
    }
}