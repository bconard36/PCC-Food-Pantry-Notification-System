require('dotenv').config();
const express = require('express');
const sql = require('mssql');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_NAME,
    options: {
        encrypt: true, 
        trustServerCertificate: true 
    }
};

// GET: Fetch and format notifications
app.get('/api/notifications', async (req, res) => {
    try {
        const pool = await sql.connect(dbConfig);
        
        // JOIN Users for names, JOIN Templates for template names
        const result = await pool.request().query(`
            SELECT 
                n.NotificationID, 
                n.SendUserID, 
                n.Subject, 
                n.DateSent, 
                n.Message, 
                n.SubscriberCount,
                u.FirstName,
                u.LastName,
                t.Name as TemplateName
            FROM dbo.Notifications n
            LEFT JOIN dbo.Users u ON n.SendUserID = u.UserID
            LEFT JOIN dbo.Templates t ON n.TemplateID = t.TemplateID
            ORDER BY n.DateSent DESC
        `);

        const formattedData = result.recordset.map(row => {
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

            // Handle potential nulls safely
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
        console.error("Database query error:", err);
        res.status(500).json({ error: "Error fetching notifications from database" });
    }
});

// GET: Fetch templates
app.get('/api/templates', async (req, res) => {
    try {
        const pool = await sql.connect(dbConfig);
        const result = await pool.request().query(`
            SELECT TemplateID, Name, Subject, Body 
            FROM dbo.Templates 
            ORDER BY Name ASC
        `);
        
        const templates = result.recordset.map(row => ({
            id: row.TemplateID,
            name: row.Name,
            subject: row.Subject,
            content: row.Body
        }));

        res.json(templates);
    } catch (err) {
        console.error("Database query error:", err);
        res.status(500).json({ error: "Error fetching templates" });
    }
});

// POST: Create or Update a Template
app.post('/api/templates', async (req, res) => {
    const { id, name, subject, content } = req.body;
    try {
        const pool = await sql.connect(dbConfig);
        if (id) {
            // Update existing template
            await pool.request()
                .input('id', sql.Int, id)
                .input('name', sql.NVarChar, name)
                .input('subject', sql.NVarChar, subject)
                .input('content', sql.NVarChar, content)
                .query(`
                    UPDATE dbo.Templates 
                    SET Name = @name, Subject = @subject, Body = @content 
                    WHERE TemplateID = @id
                `);
        } else {
            // Insert new template
            await pool.request()
                .input('name', sql.NVarChar, name)
                .input('subject', sql.NVarChar, subject)
                .input('content', sql.NVarChar, content)
                .query(`
                    INSERT INTO dbo.Templates (Name, Subject, Body) 
                    VALUES (@name, @subject, @content)
                `);
        }
        res.json({ success: true });
    } catch (err) {
        console.error("Error saving template:", err);
        res.status(500).json({ error: "Error saving template" });
    }
});

// DELETE: Remove a Template
app.delete('/api/templates/:id', async (req, res) => {
    const templateId = req.params.id;
    try {
        const pool = await sql.connect(dbConfig);
        
        // Remove Foreign Key bindings in Notifications before deleting the template
        await pool.request()
            .input('id', sql.Int, templateId)
            .query(`
                UPDATE dbo.Notifications SET TemplateID = NULL WHERE TemplateID = @id;
                DELETE FROM dbo.Templates WHERE TemplateID = @id;
            `);
            
        res.json({ success: true });
    } catch (err) {
        console.error("Error deleting template:", err);
        res.status(500).json({ error: "Error deleting template" });
    }
});

app.listen(port, () => {
    console.log(`PCC Backend Server running on http://localhost:${port}`);
});