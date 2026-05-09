/*
Author: Nelson Jeffers
Date: 5/1/2026
Overview: This Javascript file connects to the database and allows the notification to be sent to the database.
*/

import sql from 'mssql';

//Connects to Database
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

    async connect() {
        this.pool = await sql.connect(this.config);
        console.log("Successfully Connected to Database")
    }

    //Saves the Send Notification to Database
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