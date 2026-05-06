/**================================================================================
 * NotificationController.js
 * Overview: Handles the business logic for notification and template routes.
 * Formats data retrieved from the Database class before sending it to the client.
 =================================================================================*/
const Template = require('../models/Template');

module.exports = class NotificationController {
    constructor(database) {
        this.database = database;
    }

    async getNotifications(req, res) {
        try {
            const recordset = await this.database.fetchNotifications();
            
            // Format dates and names before sending to the frontend
            const formattedData = recordset.map(row => {
                const d = new Date(row.DateSent);
                const yyyy = d.getFullYear();
                const m = d.getMonth() + 1;
                const day = d.getDate();
                
                let hh = d.getHours();
                const mm = d.getMinutes().toString().padStart(2, '0');
                const ampm = hh >= 12 ? 'PM' : 'AM';
                
                hh = hh % 12;
                hh = hh ? hh : 12; 
                const paddedHour = hh.toString().padStart(2, '0');
                const formattedDate = `${yyyy}-${m}-${day}<br>${paddedHour}:${mm} ${ampm}`;

                // Fallback if user doesn't have a valid first/last name
                const staffName = (row.FirstName && row.LastName) 
                    ? `${row.FirstName} ${row.LastName}` 
                    : `User ${row.SendUserID}`;

                return {
                    id: `log-${row.NotificationID}`,
                    datetime: formattedDate,
                    subject: row.Subject || 'No Subject',
                    template: row.TemplateName || null, 
                    staff: staffName, 
                    sentTo: `${row.SubscriberCount || 0} subs`,
                    message: row.Message || '<p>No message body.</p>'
                };
            });

            res.json(formattedData);
        } catch (err) {
            res.status(500).json({ error: "Error fetching notifications" });
        }
    }

    async getTemplates(req, res) {
        try {
            const recordset = await this.database.fetchTemplates();
            
            // Cast database rows into Model objects
            const templates = recordset.map(row => new Template(
                row.TemplateID,
                row.Name,
                row.Subject,
                row.Body
            ));
            
            res.json(templates);
        } catch (err) {
            res.status(500).json({ error: "Error fetching templates" });
        }
    }

    async saveTemplate(req, res) {
        try {
            const { id, name, subject, content } = req.body;
            const template = new Template(id, name, subject, content);
            await this.database.upsertTemplate(template);
            res.json({ success: true });
        } catch (err) {
            res.status(500).json({ error: "Error saving template" });
        }
    }

    async deleteTemplate(req, res) {
        try {
            const templateId = req.params.id;
            await this.database.deleteTemplate(templateId);
            res.json({ success: true });
        } catch (err) {
            res.status(500).json({ error: "Error deleting template" });
        }
    }
}