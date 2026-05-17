/**
 * @file Database.js
 * @overview Defines the Database class which handles SQL Server connections and raw queries.
 */

const path = require("path");
require('dotenv').config({ path: path.join(__dirname, "..", ".env")});

/**
 * Class handling database connections and operations.
 */
module.exports = class Database {
    /**
     * Configures the SQL connection pool using environment variables.
     */
    constructor() {
        this.sql = require('mssql');
        this.pool = this.sql.connect({
            server: process.env.DB_SERVER,
            database: process.env.DB_NAME,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            options: {
                enableArithAbort: true,
                trustServerCertificate: true,
                encrypt: true 
            }
        });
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

    /**
     * Inserts a new notification into the database.
     * @param {Object} data - The notification data payload
     * @returns {Promise<Object>} Request execution result
     */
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

    /**
     * Adds a new user account to the database.
     * @param {Object} newUser - User object payload
     * @returns {Promise<Object>} Request execution result
     */
    async addUser(newUser) {
        try {
            let pool = await this.pool;
            return await pool.request()
                .input("Username", this.sql.NVARCHAR(50), newUser.username)
                .input("FirstName", this.sql.NVARCHAR(50), newUser.firstName)
                .input("LastName", this.sql.NVARCHAR(50), newUser.lastName)
                .input("Email", this.sql.NVARCHAR(255), newUser.email)
                .input("PasswordHash", this.sql.NVARCHAR(255), newUser.hashedPassword)
                .input("Role", this.sql.NVARCHAR(20), newUser.role)
                .query(`
                    INSERT INTO dbo.Users (Username, FirstName, LastName, Email, PasswordHash, Role) 
                    VALUES (@Username, @FirstName, @LastName, @Email, @PasswordHash, @Role);
                `);
        } catch (err) {
            console.error("DB Insert Error:", err);
            throw err;
        }
    }

    /**
     * Verifies if a user exists by username for authentication.
     * @param {string} username - The username to check
     * @returns {Promise<Array>} Recordset containing user credentials
     */
    async checkUser(username) {
        try {
            let pool = await this.pool;
            let records = await pool.request()
                .input('Username', this.sql.NVARCHAR(50), username)
                .query('SELECT UserID, Username, PasswordHash, Role FROM dbo.Users WHERE Username = @Username');
            return records.recordset;
        } catch (err) {
            console.error("DB Check User Error:", err);
            throw err;
        }
    }
}