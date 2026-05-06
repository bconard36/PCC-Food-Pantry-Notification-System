/**================================================================================
 * Database.js
 * Overview: This file defines the Database class, which establishes a connection
 * to the database using credentials stored in a .env file. It includes methods for 
 * fetching notifications, performing CRUD operations on templates, and user management.
 =================================================================================*/
const path = require("path");
require('dotenv').config({ path: path.join(__dirname, "..", ".env")});

module.exports = class Database {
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

    // ==========================================
    // NOTIFICATIONS & TEMPLATES
    // ==========================================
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

    // ==========================================
    // USERS (Authentication & Registration)
    // ==========================================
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
                .query(`
                    INSERT INTO dbo.Users (Username, FirstName, LastName, Email, PasswordHash, Role) 
                    VALUES (@Username, @FirstName, @LastName, @Email, @PasswordHash, @Role);
                `);
            return request;
        } catch (err) {
            console.error("DB Insert Error:", err);
            throw err;
        }
    }

    async fetchUser(key) {
        try {
            let pool = await this.pool;
            let records = await pool.request()
                .input('key', this.sql.NVARCHAR(50), key)
                .query('SELECT * FROM dbo.Users WHERE Username = @key');
            return records.recordset;
        } catch (err) {
            console.error("DB Fetch User Error:", err);
            throw err;
        }
    }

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