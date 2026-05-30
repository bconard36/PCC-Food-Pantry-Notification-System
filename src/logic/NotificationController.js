<<<<<<< HEAD
/**
 * @file NotificationController.js
 * @overview Handles the business logic for notification and template routes, formatting 
 * database records into strictly defined Data Transfer Objects (DTOs).
 */

const Template = require('./Template');
const Notification = require('./Notification');

/**
 * Controller class for Notifications and Templates.
 */
module.exports = class NotificationController {
    /**
     * @param {Object} database - The database instance
     */
    constructor(database) {
        this.database = database;
    }

    /**
     * Fetches and formats notifications for the frontend.
     * @param {Object} req - Express request
     * @param {Object} res - Express response
     */
    async getNotifications(req, res) {
        try {
            const recordset = await this.database.fetchNotifications();
            
            const formattedData = recordset.map(row => {
                const notification = new Notification(
                    row.NotificationID,
                    row.SendUserID,
                    row.Subject,
                    row.DateSent,
                    row.Message,
                    row.SubscriberCount,
                    row.FirstName,
                    row.LastName,
                    row.TemplateName
                );
                return notification.toFrontendDTO();
            });

            res.json(formattedData);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Error fetching notifications" });
        }
    }

    /**
     * Creates a new notification in the database (Resend Action).
     * @param {Object} req - Express request
     * @param {Object} res - Express response
     */
    async resendNotification(req, res) {
        try {
            const { subject, message } = req.body;
            await this.database.addNotification({
                subject: subject,
                message: message
            });
            res.status(201).json({ success: true, message: "Notification sent successfully." });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Error sending notification" });
        }
    }

    /**
     * Fetches all templates from the database.
     * @param {Object} req - Express request
     * @param {Object} res - Express response
     */
    async getTemplates(req, res) {
        try {
            const recordset = await this.database.fetchTemplates();
            const templates = recordset.map(row => new Template(
                row.TemplateID,
                row.Name,
                row.Subject,
                row.Body
            ));
            res.json(templates);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Error fetching templates" });
        }
    }

    /**
     * Saves a new or updated template to the database.
     * @param {Object} req - Express request
     * @param {Object} res - Express response
     */
    async saveTemplate(req, res) {
        try {
            const { id, name, subject, content } = req.body;
            const template = new Template(id, name, subject, content);
            await this.database.upsertTemplate(template);
            res.json({ success: true });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Error saving template" });
        }
    }

    /**
     * Deletes a template from the database.
     * @param {Object} req - Express request
     * @param {Object} res - Express response
     */
    async deleteTemplate(req, res) {
        try {
            const templateId = req.params.id;
            await this.database.deleteTemplate(templateId);
            res.json({ success: true });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Error deleting template" });
        }
    }
=======
/**
 * @file NotificationController.js
 * @overview Handles the business logic for notification and template routes, formatting 
 * database records into strictly defined Data Transfer Objects (DTOs).
 */

const Template = require('./Template');
const Notification = require('./Notification');

/**
 * Controller class for Notifications and Templates.
 */
module.exports = class NotificationController {
    /**
     * @param {Object} database - The database instance
     */
    constructor(database) {
        this.database = database;
    }

    /**
     * Fetches and formats notifications for the frontend.
     * @param {Object} req - Express request
     * @param {Object} res - Express response
     */
    async getNotifications(req, res) {
        try {
            const recordset = await this.database.fetchNotifications();
            
            const formattedData = recordset.map(row => {
                const notification = new Notification(
                    row.NotificationID,
                    row.SendUserID,
                    row.Subject,
                    row.DateSent,
                    row.Message,
                    row.SubscriberCount,
                    row.FirstName,
                    row.LastName,
                    row.TemplateName
                );
                return notification.toFrontendDTO();
            });

            res.json(formattedData);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Error fetching notifications" });
        }
    }

    /**
     * Creates a new notification in the database (Resend Action).
     * @param {Object} req - Express request
     * @param {Object} res - Express response
     */
    async resendNotification(req, res) {
        try {
            const { subject, message } = req.body;
            await this.database.addNotification({
                subject: subject,
                message: message
            });
            res.status(201).json({ success: true, message: "Notification sent successfully." });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Error sending notification" });
        }
    }

    /**
     * Fetches all templates from the database.
     * @param {Object} req - Express request
     * @param {Object} res - Express response
     */
    async getTemplates(req, res) {
        try {
            const recordset = await this.database.fetchTemplates();
            const templates = recordset.map(row => new Template(
                row.TemplateID,
                row.Name,
                row.Subject,
                row.Body
            ));
            res.json(templates);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Error fetching templates" });
        }
    }

    /**
     * Saves a new or updated template to the database.
     * @param {Object} req - Express request
     * @param {Object} res - Express response
     */
    async saveTemplate(req, res) {
        try {
            const { id, name, subject, content } = req.body;
            const template = new Template(id, name, subject, content);
            await this.database.upsertTemplate(template);
            res.json({ success: true });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Error saving template" });
        }
    }

    /**
     * Deletes a template from the database.
     * @param {Object} req - Express request
     * @param {Object} res - Express response
     */
    async deleteTemplate(req, res) {
        try {
            const templateId = req.params.id;
            await this.database.deleteTemplate(templateId);
            res.json({ success: true });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Error deleting template" });
        }
    }
>>>>>>> billy-c-sprint-2-sms
}