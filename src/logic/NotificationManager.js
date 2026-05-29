/*
Author: Nelson Jeffers
Date: 5/1/2026
Overview: This Javascript file creates a relation between the database and the notification page.
*/

const express = require('express');
const Database = require('../database/Database.js');
const dotenv = require('dotenv');
const SendEmail = require('./Mailer.js');
const { 
    validateNotification
} = require('../utilities/validation.js');

dotenv.config();

/**
 * Manages the notification form and submission
 */
module.exports = class NotificationManager {
    constructor(database) {
        this.database = database;
        this.sendEmail = new SendEmail();
    }

    /**
     * Renders the notification form page
     * @param {object} req Express request
     * @param {object} res Express response
     */
    async showForm(req, res) {
        const templates = await this.database.fetchTemplates();
        res.render('send-notification', {
            user: req.session.user,
            templates
        });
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

            const validation = validateNotification(subject, message);

            if (!validation.valid) {
                return res.status(400).send(validation.error);
            }

            const subscriberList = req.body.subscriberList;

            const recipients = await this.database.getRecipients(subscriberList);

            console.log("Subscriber List:", req.body.subscriberList);

            if (!recipients.length) {
                throw new Error("No subscribers found.");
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