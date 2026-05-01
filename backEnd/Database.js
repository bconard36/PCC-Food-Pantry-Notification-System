/**
 * Database.js
 * Author: Billy Conard
 * Date: 04/30/2026
 * Overview: This file defines a database class and holds query logic. Will be expanded
 * once tables are created
 */
// Store DB credentials in a .env file and require module
require('dotenv').config();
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

    // // Add User Method 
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
}