/*
Author: Nelson Jeffers
Date: 5/1/2026
Overview: This Javascript file creates a relation between the database and the notification page.
*/

import express from 'express';
import SqlServer from './database/database.js';
import dotenv from 'dotenv';

dotenv.config();

//Implements ability to send subject and message data.
class NotificationController {
    constructor(database) {
        this.database = database;
    }

    showForm(req, res) {
        res.render('send-notification');
    }

    async showConfirmation(req, res) {
        const sendUserId = 20; //placeholder for req.session.user.userId;
        const subject = req.body.subject;
        const message = req.body.message;
        const subscriberCount = 0; //placeholder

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
    }
}

export default NotificationController;