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
        const lists = await this.database.fetchSubscriberLists();
        const templates = await this.database.fetchTemplates();
        let userPreferences = [];
        res.render('send-notification', {
            user: req.session.user,
            templates,
            lists,
            userPreferences
        });
    }

    async submitNotification(req, res) {
        try {
            if (!req.session.user) {
                return res.status(401).send("No logged in user");
            }

            const recipientList = req.body.recipientList;

            const sendUserId = req.session.user.userId;
            const subject = req.body.subject;
            const message = req.body.message;
            const targetLists = Array.isArray(req.body.notificationLists)
                ? req.body.notificationLists
                : [req.body.notificationLists].filter(Boolean);

            const validation = validateNotification(subject, message);
            if (!validation.valid) {
                return res.status(400).send(validation.error);
            }

            const recipientSet = new Set();

            for (const listName of targetLists) {
                const records = await this.database.getRecipientsByList(listName);
                records
                    .filter(user => {
                        if (
                            !recipientList ||
                            recipientList === "all"
                        ) {
                            return true;
                        }
                        try {
                            const preferences =
                                JSON.parse(user.Preferences || "[]");
                            return preferences.includes(recipientList);
                        } catch {
                            return false;
                        }
                    })
                    .forEach(user => {
                        if (user.Email) {
                            recipientSet.add(user.Email);
                        }
                    });
            }
            const recipients = [...recipientSet];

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
                JSON.stringify(targetLists)
            );

            res.render('confirmation', { subject, message, user: req.session.user });

        } catch (error) {
            console.error(error);
            res.status(500).send("Email failed.");
        }
    } 
}