/*
Author: Nelson Jeffers
Date: 5/1/2026
Overview: This Javascript file connects to the database and allows the notification to be sent to the database.
*/

import sql from 'mssql';

/**
 * Manages the connection to the SQL Database, writes each notification to the database, and takes the emails from the database for sending.
 */
class SqlServer {
    constructor() {
        this.config = {
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            server: process.env.DB_SERVER,
            database: process.env.DB_NAME,
            options: {
                encrypt: false,
                trustServiceCertificate: true
            }
        };

        this.pool = null;
    }
    
    /**
     * Starts the connection to the database
     */
    async connect() {
        this.pool = await sql.connect(this.config);
        console.log("Successfully Connected to Database")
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
            .input('sendUserId', sql.Int, sendUserId)
            .input('subject', sql.NVarChar, subject)
            .input('message', sql.NVarChar(sql.MAX), message)
            .input('subscriberCount', sql.Int, subscriberCount)

            .query(`
                INSERT INTO Notifications (SendUserID, Subject, Message, SubscriberCount)
                VALUES (@sendUserId, @subject, @message, @subscriberCount)
                `)
    }

    /**
     * Reads the Email list from the database.
     * @returns {Promis<string[]>} Returns an array of email addresses
     */
    async getRecipients() {
        const result = await this.pool.request().query(`
            SELECT Email
            FROM Users
            WHERE Email IS NOT NULL
        `);
        return result.recordset.map(user => user.Email);

    }

//For Potential Template Implementation
/*
    async getNotifications() {
        const result = await this.pool.request()
            .query(`
                SELECT * FROM Notification
                ORDER BY CreatedAt DESC
                `);
        return result.recordset;
    }
*/
}

export default SqlServer;