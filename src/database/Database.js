/**================================================================================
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
================================================================================*/

// Store DB credentials in a .env file and require module
const sql = require('mssql');
const path = require("path");
require('dotenv').config({ path: path.join(__dirname, "..", "..", ".env")});

/*
 * Database class constructor to manage database connections 
 * Creates a database class using shared pool and sql connections 
 * Houses all database logic - adding/removing users, validating 
 * user data, updating passwords, etc.  
*/
module.exports = class Database {
    constructor() {
        this.pool = null;
        this.sql = sql;
    }
    
    // Database connect method 
    // Uses stored credentials from .env file 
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
                    INSERT INTO Users (Username, FirstName, LastName, Email, PasswordHash, Role) 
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
            let pool = await this.pool;
            let records = await pool.request()
                .input('key', this.sql.NVarChar(50), key)
                .query('SELECT * FROM Users WHERE username = @key'); 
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
            let pool = await this.pool;
            let records = await pool.request()
                .input('Username', this.sql.NVarChar(50), username)
                .query('SELECT UserID, FirstName, Username, Email, Phone, SMS_OptIn, Role, PasswordHash, Preferences FROM Users WHERE Username = @Username');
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
            let pool = await this.pool;
            let records = await pool.request()
                .input('Email', this.sql.NVarChar(255), email)
                .query('SELECT UserID, FirstName, Email, Role, PasswordHash FROM Users WHERE Email = @Email')
            return records.recordset;
        } catch (err) {
            console.error(err);
            throw (err);
        }
    }

    async saveNotification(sendUserId, subject, message, subscriberCount, category) {
        await this.pool.request()
            .input('sendUserId', this.sql.Int, sendUserId)
            .input('subject', this.sql.NVarChar, subject)
            .input('message', this.sql.NVarChar(this.sql.MAX), message)
            .input('subscriberCount', this.sql.Int, subscriberCount)
            .input('category', this.sql.NVarChar(50), category)
            .query(`
                INSERT INTO Notifications (SendUserID, Subject, Message, SubscriberCount, Category)
                VALUES (@sendUserId, @subject, @message, @subscriberCount, @category)
            `);
    }

    async getRecipientsByList(listName) {
        try {
            let pool = await this.pool;
            let request = pool.request();
            let query = `SELECT Email, Phone, SMS_OptIn FROM Users WHERE Email IS NOT NULL`;

            if (listName && listName !== 'all') {
                request.input('ListName', this.sql.NVarChar, `%${listName}%`);
                query += ` AND Preferences LIKE @ListName`;
            }

            let result = await request.query(query);
            return result.recordset;
        } catch (err) {
            console.error("DB Get Recipients Error:", err);
            throw err;
        }
    }

    async fetchDashboardNotifications(userPrefs) {
        try {
            let pool = await this.pool;
            if (!userPrefs || userPrefs.length === 0) return [];
            
            const inClause = userPrefs.map(p => `'${p.replace(/'/g, "''")}'`).join(',');
            
            let result = await pool.request().query(`
                SELECT TOP 10 NotificationID, Subject, DateSent, Message, Category
                FROM dbo.Notifications
                WHERE Category IN (${inClause}) OR Category = 'all'
                ORDER BY DateSent DESC
            `);
            return result.recordset;
        } catch (err) {
            console.error("DB Fetch Dashboard Notifications Error:", err);
            throw err;
        }
    }

    async fetchNotifications() {
        try {
            let pool = await this.pool;
            let result = await pool.request().query(`
                SELECT 
                    n.NotificationID, n.SendUserID, n.Subject, n.DateSent, n.Message, n.SubscriberCount,
                    u.FirstName, u.LastName, t.Name as TemplateName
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
                .input('SendUserID', this.sql.Int, data.sendUserId || 20)
                .input('Subject', this.sql.NVarChar, data.subject)
                .input('DateSent', this.sql.DateTime, new Date())
                .input('Message', this.sql.NVarChar, data.message)
                .input('SubscriberCount', this.sql.Int, 0)
                .input('Category', this.sql.NVarChar(50), data.category || 'main_campus')
                .query(`
                    INSERT INTO dbo.Notifications (SendUserID, Subject, DateSent, Message, SubscriberCount, Category) 
                    VALUES (@SendUserID, @Subject, @DateSent, @Message, @SubscriberCount, @Category);
                `);
        } catch (err) {
            console.error("DB Insert Notification Error:", err);
            throw err;
        }
    }

    async fetchSubscriberLists() {
        const result = await this.pool.request().query(`
            SELECT ListID, ListName
            FROM SubscriberLists
            ORDER BY ListName
        `);

        return result.recordset;
    }

    async createSubscriberList(listName) {
        return await this.pool.request()
            .input("ListName", sql.NVarChar(100), listName)
            .query(`
                INSERT INTO SubscriberLists (ListName)
                VALUES (@ListName)
            `);
    }

async deleteSubscriberList(listId) {

    try {

        const pool = await this.pool;

        // Get the list name before deleting
        const listResult = await pool.request()
            .input(
                'ListID',
                this.sql.Int,
                listId
            )
            .query(`
                SELECT ListName
                FROM SubscriberLists
                WHERE ListID = @ListID
            `);

        if (listResult.recordset.length === 0) {
            throw new Error("List not found");
        }

        const listName =
            listResult.recordset[0].ListName;

        // Get all users
        const usersResult = await pool.request()
            .query(`
                SELECT UserID, Preferences
                FROM Users
            `);

        // Remove the list from each user's preferences
        for (const user of usersResult.recordset) {

            let preferences = [];

            try {
                preferences =
                    JSON.parse(user.Preferences || "[]");
            } catch {
                continue;
            }

            const updatedPreferences =
                preferences.filter(
                    pref => pref !== listName
                );

            await pool.request()
                .input(
                    'UserID',
                    this.sql.Int,
                    user.UserID
                )
                .input(
                    'Preferences',
                    this.sql.NVarChar,
                    JSON.stringify(updatedPreferences)
                )
                .query(`
                    UPDATE Users
                    SET Preferences = @Preferences
                    WHERE UserID = @UserID
                `);
        }

        // Finally delete the list
        await pool.request()
            .input(
                'ListID',
                this.sql.Int,
                listId
            )
            .query(`
                DELETE FROM SubscriberLists
                WHERE ListID = @ListID
            `);

    } catch (err) {

        console.error(
            "Delete Subscriber List Error:",
            err
        );

        throw err;
    }
}

async removeListFromUserPreferences(listName) {
    const pool = await this.pool;

    const users = await pool.request().query(`
        SELECT UserID, Preferences
        FROM Users
    `);

    for (const user of users.recordset) {

        let prefs = [];

        try {
            prefs = JSON.parse(user.Preferences || "[]");
        } catch {
            continue;
        }

        const updatedPrefs =
            prefs.filter(pref => pref !== listName);

        await pool.request()
            .input('UserID', this.sql.Int, user.UserID)
            .input(
                'Preferences',
                this.sql.NVarChar,
                JSON.stringify(updatedPrefs)
            )
            .query(`
                UPDATE Users
                SET Preferences = @Preferences
                WHERE UserID = @UserID
            `);
    }
}

    async updateUserPreferences(userId, prefs) {

    await this.pool.request()
        .input("UserID", userId)
        .input("Preferences", JSON.stringify(prefs))
        .query(`
            UPDATE Users
            SET Preferences = @Preferences
            WHERE UserID = @UserID
        `);
}

    async fetchTemplates() {
        try {
            let pool = await this.pool;
            let result = await pool.request().query(`SELECT TemplateID, Name, Subject, Body FROM dbo.Templates ORDER BY Name ASC`);
            return result.recordset;
        } catch (err) {
            console.error("DB Fetch Templates Error:", err);
            throw err;
        }
    }

    async upsertTemplate(template) {
        try {
            let pool = await this.pool;
            if (template.id) {
                return await pool.request()
                    .input('id', this.sql.Int, template.id)
                    .input('name', this.sql.NVarChar, template.name)
                    .input('subject', this.sql.NVarChar, template.subject)
                    .input('content', this.sql.NVarChar, template.content)
                    .query(`UPDATE dbo.Templates SET Name = @name, Subject = @subject, Body = @content WHERE TemplateID = @id`);
            } else {
                return await pool.request()
                    .input('name', this.sql.NVarChar, template.name)
                    .input('subject', this.sql.NVarChar, template.subject)
                    .input('content', this.sql.NVarChar, template.content)
                    .query(`INSERT INTO dbo.Templates (Name, Subject, Body) VALUES (@name, @subject, @content)`);
            }
        } catch (err) {
            console.error("DB Upsert Template Error:", err);
            throw err;
        }
    }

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

    async updateUserProfile(userId, username, email, phone, smsOptIn, hashedPassword) {
        try {
            let pool = await this.pool;
            let request = pool.request()
                .input('UserId', this.sql.Int, userId)
                .input('Username', this.sql.NVarChar(50), username)
                .input('Email', this.sql.NVarChar(255), email)
                .input('Phone', this.sql.NVarChar(20), phone)
                .input('SMSOptIn', this.sql.Bit, smsOptIn ? 1 : 0);
            
            let query = `UPDATE Users SET Username = @Username, Email = @Email, Phone = @Phone, SMS_OptIn = @SMSOptIn`;

            if (hashedPassword) {
                request.input('PasswordHash', this.sql.NVarChar(255), hashedPassword);
                query += `, PasswordHash = @PasswordHash`;
            }
            query += ` WHERE UserID = @UserId`;
            
            return await request.query(query);
        } catch (err) {
            console.error("DB Update Profile Error:", err);
            throw err;
        }
    }

    async updateUserSubscriptions(userId, subsJson) {
        try {
            let pool = await this.pool;
            return await pool.request()
                .input('UserId', this.sql.Int, userId)
                .input('Preferences', this.sql.NVarChar, subsJson)
                .query(`UPDATE Users SET Preferences = @Preferences WHERE UserID = @UserId`);
        } catch (err) {
            console.warn("DB Update Subscriptions Error:", err.message);
        }
    }

    async deleteUserAccount(userId) {
        try {
            let pool = await this.pool;
            return await pool.request()
                .input('UserId', this.sql.Int, userId)
                .query(`DELETE FROM Users WHERE UserID = @UserId`);
        } catch (err) {
            console.error("DB Delete Account Error:", err);
            throw err;
        }
    }

    /**
     * Saves a password reset token and an expiry value in the database
     * Expiry value given a 15 minute verification window 
     * @param {String} email - user's email address
     * @param {String} tokenHash - hash value for password reset token 
     * @returns {Promise} - A promise that resolves to an updated user record with added values 
     * in the ResetToken and Expiry columns, replacing the NULL values. 
     */
    async saveResetToken(email, tokenHash) {
        try {
            let pool = await this.pool;
            return await pool.request()
                .input("Email", this.sql.VarChar(255), email)
                .input("TokenHash", this.sql.VarChar(255), tokenHash)
                .input("Expiry", this.sql.DateTime, new Date(Date.now() + 900000)) // 15 minute expiration on tokens
                .query("UPDATE Users SET ResetToken = @TokenHash, Expiry = @Expiry WHERE Email = @Email"); 
        } catch (err) {
            console.error("DB Save Password Reset Token Error: ", err);
            throw err;
        }
    }

    /**
     * Validates a stored token value against a user-provided token value 
     * @param {String} tokenHash - hash value for password reset token 
     * @returns {Promise} - A promise that resolves to a user record if found, or an empty
     * array if no results are returned. 
     */
    async validateEmailToken(tokenHash) {
        try {
            let pool = await this.pool;
            let result = await pool.request()
                .input("TokenHash", this.sql.NVarChar(255), tokenHash)
                .query("SELECT Email, ResetToken, Expiry FROM Users WHERE ResetToken = @TokenHash AND Expiry > GETDATE();")
            return result.recordset;
        } catch (err) {
            console.error("Email Validation Link Error: ", err);
            throw err;
        }
    }

    /**
     * Updates the user's stored password hash after a successful password reset 
     * @param {String} hash - new hashed password to store in the database
     * @param {String} tokenHash - hashed token string 
     * @returns {Promise} - A promise that resolves to an updated PasswordHash value being stored
     * in the database as a user's newly reset password.
     */
    async updatePasswordHash(hash, tokenHash) {
        try {
            let pool = await this.pool;
            return await pool.request()
                .input("PasswordHash", this.sql.NVarChar(255), hash)
                .input("TokenHash", this.sql.NVarChar(255), tokenHash)
                .query("UPDATE Users SET PasswordHash = @PasswordHash WHERE ResetToken = @TokenHash")
        } catch (err) {
            console.error("DB Update Password Hash Error: ", err);
        }
    }

    /**
     * Reset's the ResetToken and Expiry values to NULL after a successful password reset
     * @param {String} token - token string for email verification
     * @returns {Promise} - A promise that resolves to resetting a user's ResetToken and Expiry
     * column values to NULL.
     */
    async removeResetToken(token) {
        try {
            let pool = await this.pool;
            return await pool.request()
                .input("Token", this.sql.NVarChar(255), token)
                .query("UPDATE Users SET ResetToken = NULL, Expiry = NULL WHERE ResetToken = @token");
        } catch (err) {
            console.error("DB Delete Password Reset Token Error: ", err);
            throw err;
        }
    }
}