/*
Author: Nelson Jeffers
Date: 5/1/2026
Overview: This Javascript file creates a relation between the database and the notification page.
*/

import express from 'express';
import SqlServer from '../database/database.js';
import dotenv from 'dotenv';
import SendEmail from './mailer.js'

dotenv.config();

/**
 * Manages the notification form and submission
 */
class NotificationController {
    constructor(database) {
        this.database = database;
        this.sendEmail = new SendEmail();
    }

    /**
     * Renders the notification form page
     * @param {object} req Express request
     * @param {object} res Express response
     */
    showForm(req, res) {
        res.render('send-notification');
    }

    /**
     * Submits the form
     * @param {object} req Express request
     * @param {object} res Express response
     */
    async submitNotification(req, res) {

        try {

            if (!req.session.user) {
                return res.status(401).send("No logged in user");
            }

            const sendUserId = req.session.user.userId;
            const subject = req.body.subject;
            const message = req.body.message;

            const strippedMessage = message.replace(/<[^>]*>/g, '').trim();

            if (!subject.trim() || !strippedMessage) {
                return res.status(400).send(
                    "Subject and message cannot be blank"
                );
            }

            const recipients = await this.database.getRecipients();

            if (!recipients.length) {
                throw new Error("No subscribers founds.");
            }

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