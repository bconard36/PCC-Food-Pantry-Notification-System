/*
Author: Nelson Jeffers
Date: 5/1/2026
Overview: This Javascript file creates a relation between the database and the notification page.
*/

import express from 'express';
import SqlServer from './database/database.js';
import dotenv from 'dotenv';
import SendEmail from './mailer.js'

dotenv.config();

//Implements ability to send subject and message data.
class NotificationController {
    constructor(database) {
        this.database = database;
        this.sendEmail = new SendEmail();
    }

    showForm(req, res) {
        res.render('send-notification');
    }

    async submitNotification(req, res) {

        try {
            const sendUserId = 20; //placeholder for req.session.user.userId;
            const subject = req.body.subject;
            const message = req.body.message;
            const recipients = [
                "nelson.jeffers@pcc.edu"
            ];

            await this.sendEmail.sendBulkNotification(
                recipients,
                subject,
                message
            );

            const subscriberCount = recipients.length;

            await this.database.saveNotification(
                sendUserId,
                subject,
                message,
                subscriberCount
            );

            res.render('confirmation', {
                subject,
                message
            });

        } catch (error) {
        console.error(error);
        res.status(500).send("Email failed.");
        }
    } 
}

export default NotificationController;