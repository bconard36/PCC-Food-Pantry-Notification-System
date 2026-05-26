// /**================================================================================
//  * Database.js
//  * Author: Billy Conard
//  * Date: 04/30/2026
//  * Overview: This file defines the Database class, which establishes a connection
//  * to the database using credentials stored in a .env file. It also includes methods for 
//  * interacting with the database, such as adding new users.
//  * 
//  * Parameterized queries are used to protect against SQL injection and 
//  * maintain data integrity. Passwords are securely stored as hashes, and 
//  * plain text passwords are never stored. 
//  =================================================================================*/
// // Store DB credentials in a .env file and require module
// const path = require("path");
// require('dotenv').config({ path: path.join(__dirname, "..", ".env")});

// /**
//  * Database class constructor to manage database connections 
//  * This class uses the mssql module to connect to a SQL Server database
//  * and provides methods for adding users and fetching user data 
//  * The connection is established and shared across methods 
//  */
// module.exports = class Database {
//     constructor() {
//         // Use the constructor to intialize a connection 
//         this.sql = require('mssql');
//         this.pool = this.sql.connect({
//             server: process.env.DB_SERVER,
//             database: process.env.DB_NAME,
//             user: process.env.DB_USER,
//             password: process.env.DB_PASSWORD,
//             options: {
//                 enableArithAbort: true,
//                 trustServerCertificate: true,
//                 encrypt: false
//             }
//         });
//     }

//     /**
//      * Adds a new user to the database 
//      * @param {Object} newUser - The user object containing user details
//      * @returns {Promise} - A promise that resolves when the user is added successfully 
//      * This method uses parameterized queries to prevent SQL injection and ensure data integrity  
//      */
//     async addUser(newUser) {
//         try {
//             let pool = await this.pool;
//             let request = await pool.request()
//                             .input("Username", this.sql.NVARCHAR(50), newUser.username)
//                             .input("FirstName", this.sql.NVARCHAR(50), newUser.firstName)
//                             .input("LastName", this.sql.NVARCHAR(50), newUser.lastName)
//                             .input("Email", this.sql.NVARCHAR(255), newUser.email)
//                             .input("PasswordHash", this.sql.NVARCHAR(255), newUser.hashedPassword)
//                             .input("Role", this.sql.NVARCHAR(20), newUser.role)
//                             .query("INSERT INTO Users (Username, FirstName, LastName, Email, PasswordHash, Role) VALUES (@Username, @FirstName, @LastName, @Email, @PasswordHash, @Role);");
//             return request;
//         } catch (err) {
//             console.error("DB Insert Error:", err);
//             throw err;
//         }
//     }

//     /**
//      * Fetches a user from the database by username or email
//      * @param {string} key - The username or email to search for
//      * @returns {Promise} - A promise that resolves to the user record if found, or null if not found
//      * This method uses parameterized queries to prevent SQL injection and ensure data integrity  
//      */
//     async fetchUser(key) {
//         try {
//             let sql = this.sql;
//             let pool = await this.pool;
//             let records = await pool.request()
//                 .input('key', sql.NVARCHAR(50), key)
//                 .query('SELECT * FROM Users WHERE username = @key'); // Change from SELECT * to specific columns 
//             return records.recordset;
//         } catch (err) {
//             console.error(err);
//             throw err;
//         }
//     }

//     /**
//      * Checks if a user exists in the database by username
//      * @param {string} username - The username to search for 
//      * @returns {Promise} - A promise that resolves to the user record if found, or null if not found
//      * This method uses parameterized queries to prevent SQL injection and ensure data integrity 
//      */
//     async checkUser(username) {
//         try {
//             let sql = this.sql;
//             let pool = await this.pool;
//             let records = await pool.request()
//                 .input('Username', sql.NVARCHAR(50), username)
//                 .query('SELECT FirstName, Username, Role, PasswordHash FROM Users WHERE Username = @Username');
//             return records.recordset;
//         } catch (err) {
//             console.error(err);
//             throw err;
//         }
//     }

//       /**
//      * Checks if a user exists in the database by email
//      * @param {string} email - The email to search for 
//      * @returns {Promise} - A promise that resolves to the user record if found, or null if not found
//      * This method uses parameterized queries to prevent SQL injection and ensure data integrity 
//      */
//     async checkEmail(email) {
//         try {
//             let sql = this.sql;
//             let pool = await this.pool;
//             let records = await pool.request()
//                 .input('Email', sql.NVARCHAR(255), email)
//                 .query('SELECT FirstName, Email, Role, PasswordHash FROM Users WHERE Email = @Email')
//             return records.recordset;
//         } catch (err) {
//             console.error(err);
//             throw (err);
//         }
//     }
// }

/**
 * Author: Nelson Jeffers, Billy Conard, Jackson Kelley
 * Date: 5/25/2026
 * Overview: This file defines the Database class, which establishes a connection
 * to the database using credentials stored in a .env file. It also includes methods for 
 * interacting with the database, such as adding new users.
 * 
 * Parameterized queries are used to protect against SQL injection and 
 * maintain data integrity. Passwords are securely stored as hashes, and 
 * plain text passwords are never stored. 
 * It also allows the notifications to be sent to the database.
*/

const sql = require('mssql');
const path = require("path");
require('dotenv').config({ path: path.join(__dirname, "..", ".env")});

/**
 * Manages the connection to the SQL Database, writes each notification to the database, and takes the emails from the database for sending.
 */
module.exports = class Database {
    constructor() {
        this.pool = null;
        this.sql = sql;
    }
    
    /**
     * Starts the connection to the database
     */
    async connect() {
        try {
            this.pool = await sql.connect({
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
        console.log("Successfully Connected to Database")
        } catch (err) {
            console.log("Database connection failure.", err);
            throw err;
        }
    }

    /**
     * Adds a new user to the database 
     * @param {Object} newUser - The user object containing user details
     * @returns {Promise} - A promise that resolves when the user is added successfully 
     * This method uses parameterized queries to prevent SQL injection and ensure data integrity  
     */
    async addUser(newUser) {
        try {
            let pool = this.pool;
            return await pool.request()
                            .input("Username", this.sql.NVarChar(50), newUser.username)
                            .input("FirstName", this.sql.NVarChar(50), newUser.firstName)
                            .input("LastName", this.sql.NVarChar(50), newUser.lastName)
                            .input("Email", this.sql.NVarChar(255), newUser.email)
                            .input("PasswordHash", this.sql.NVarChar(255), newUser.hashedPassword)
                            .input("Role", this.sql.NVarChar(20), newUser.role)
                            .query(`
                                INSERT INTO Users 
                                (Username, FirstName, LastName, Email, PasswordHash, Role) 
                                VALUES (@Username, @FirstName, @LastName, @Email, @PasswordHash, @Role);
                            `);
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
                .input('key', sql.NVarChar(50), key)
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
                .input('Username', sql.NVarChar(50), username)
                .query('SELECT UserID, FirstName, Username, Role, PasswordHash FROM Users WHERE Username = @Username');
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
                .input('Email', sql.NVarChar(255), email)
                .query('SELECT UserID, FirstName, Email, Role, PasswordHash FROM Users WHERE Email = @Email')
            return records.recordset;
        } catch (err) {
            console.error(err);
            throw (err);
        }
    }

    /**
     * Saves the sent notification to the database
     * @param {int} sendUserId Logged-in User ID
     * @param {string} subject Subject Line of the Notification
     * @param {string} message Rich Text HTML of the Notification message.
     * @param {int} subscriberCount Number of recipients
     */
    async saveNotification(sendUserId, subject, message, subscriberCount) {
        await this.pool.request()
            .input('sendUserId', this.sql.Int, sendUserId)
            .input('subject', this.sql.NVarChar, subject)
            .input('message', this.sql.NVarChar(sql.MAX), message)
            .input('subscriberCount', this.sql.Int, subscriberCount)

            .query(`
                INSERT INTO Notifications (SendUserID, Subject, Message, SubscriberCount)
                VALUES (@sendUserId, @subject, @message, @subscriberCount)
                `)
    }

    /**
     * Reads the Email list from the database.
     * @returns {Promise<string[]>} Returns an array of email addresses
     */
    async getRecipients() {
        const result = await this.pool.request().query(`
            SELECT Email
            FROM Users
            WHERE Email IS NOT NULL
        `);
        return result.recordset.map(user => user.Email);

    }

    /**
     * Fetches all notifications combined with user and template data.
     * @returns {Promise<Array>} Array of recordset rows
     */
    async fetchNotifications() {
        try {
            let pool = await this.pool;
            let result = await pool.request().query(`
                SELECT 
                    n.NotificationID, 
                    n.SendUserID, 
                    n.Subject, 
                    n.DateSent, 
                    n.Message, 
                    n.SubscriberCount,
                    u.FirstName,
                    u.LastName,
                    t.Name as TemplateName
                FROM dbo.Notifications n
                LEFT JOIN dbo.Users u ON n.SendUserID = u.UserID
                LEFT JOIN dbo.Templates t ON n.TemplateID = t.TemplateID
                ORDER BY n.DateSent DESC
            `);
            return result.recordset;
        } catch (err) {
            console.error("DB Fetch Notifications Error:", err);
            throw err;
        }
    }

    async addNotification(data) {
        try {
            let pool = await this.pool;
            return await pool.request()
                .input('SendUserID', this.sql.Int, data.sendUserId || 20) // Default staff ID
                .input('Subject', this.sql.NVarChar, data.subject)
                .input('DateSent', this.sql.DateTime, new Date())
                .input('Message', this.sql.NVarChar, data.message)
                .input('SubscriberCount', this.sql.Int, 0)
                .query(`
                    INSERT INTO dbo.Notifications (SendUserID, Subject, DateSent, Message, SubscriberCount) 
                    VALUES (@SendUserID, @Subject, @DateSent, @Message, @SubscriberCount);
                `);
        } catch (err) {
            console.error("DB Insert Notification Error:", err);
            throw err;
        }
    }

    /**
     * Fetches all saved templates.
     * @returns {Promise<Array>} Array of template records
     */
    async fetchTemplates() {
        try {
            let pool = await this.pool;
            let result = await pool.request().query(`
                SELECT TemplateID, Name, Subject, Body 
                FROM dbo.Templates 
                ORDER BY Name ASC
            `);
            return result.recordset;
        } catch (err) {
            console.error("DB Fetch Templates Error:", err);
            throw err;
        }
    }

    /**
     * Inserts a new template or updates an existing one.
     * @param {Object} template - The template object
     * @returns {Promise<Object>} Request execution result
     */
    async upsertTemplate(template) {
        try {
            let pool = await this.pool;
            if (template.id) {
                return await pool.request()
                    .input('id', this.sql.Int, template.id)
                    .input('name', this.sql.NVarChar, template.name)
                    .input('subject', this.sql.NVarChar, template.subject)
                    .input('content', this.sql.NVarChar, template.content)
                    .query(`
                        UPDATE dbo.Templates 
                        SET Name = @name, Subject = @subject, Body = @content 
                        WHERE TemplateID = @id
                    `);
            } else {
                return await pool.request()
                    .input('name', this.sql.NVarChar, template.name)
                    .input('subject', this.sql.NVarChar, template.subject)
                    .input('content', this.sql.NVarChar, template.content)
                    .query(`
                        INSERT INTO dbo.Templates (Name, Subject, Body) 
                        VALUES (@name, @subject, @content)
                    `);
            }
        } catch (err) {
            console.error("DB Upsert Template Error:", err);
            throw err;
        }
    }

    /**
     * Deletes a template by ID, clearing foreign keys first.
     * @param {number} id - Template ID
     * @returns {Promise<Object>} Request execution result
     */
    async deleteTemplate(id) {
        try {
            let pool = await this.pool;
            return await pool.request()
                .input('id', this.sql.Int, id)
                .query(`
                    UPDATE dbo.Notifications SET TemplateID = NULL WHERE TemplateID = @id;
                    DELETE FROM dbo.Templates WHERE TemplateID = @id;
                `);
        } catch (err) {
            console.error("DB Delete Template Error:", err);
            throw err;
        }
    }

}