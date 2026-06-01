/*
Author: Nelson Jeffers
Date: 5/1/2026
Overview: This Javascript file creates a relation between the database and the notification page.
*/

const express = require('express');
const dotenv = require('dotenv');
const SendEmail = require('./Mailer.js');
const { validateNotification } = require('../utilities/validation.js');

dotenv.config();

module.exports = class NotificationManager {
    constructor(database) {
        this.database = database;
        this.sendEmail = new SendEmail();
    }

    async showForm(req, res) {
        const templates = await this.database.fetchTemplates();
        res.render('send-notification', {
            user: req.session.user,
            templates
        });
    }

    async submitNotification(req, res) {
        try {
            if (!req.session.user) {
                return res.status(401).send("No logged in user");
            }

            const sendUserId = req.session.user.userId;
            const subject = req.body.subject;
            const message = req.body.message;
            const category = req.body.notificationCategory || 'main_campus';

            const validation = validateNotification(subject, message);
            if (!validation.valid) {
                return res.status(400).send(validation.error);
            }

            const records = await this.database.getRecipientsByCategory(category);
            const recipients = records.map(r => r.Email);

            if (!recipients.length) {
                console.warn("No subscribers found for this category.");
            } else {
                await this.sendEmail.sendBulkNotification(recipients, subject, message);
            }

            const subscriberCount = recipients.length;

            await this.database.saveNotification(
                sendUserId,
                subject,
                message,
                subscriberCount,
                category
            );

            res.render('confirmation', { subject, message, user: req.session.user });

        } catch (error) {
            console.error(error);
            res.status(500).send("Email failed.");
        }
    } 
}