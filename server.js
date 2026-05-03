require('dotenv').config();
const express = require('express');
const sql = require('mssql');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

// Enable CORS so the frontend (running on a different port/LiveServer) can fetch data
app.use(cors());
app.use(express.json());

// SQL Server Configuration using environment variables
const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_NAME,
    options: {
        encrypt: true, // Use encryption
        trustServerCertificate: true // Trust the PCC server certificate
    }
};

// API Endpoint to fetch and format notifications
app.get('/api/notifications', async (req, res) => {
    try {
        await sql.connect(dbConfig);
        
        // Pull from dbo.Notifications
        const result = await sql.query(`
            SELECT 
                NotificationID, 
                SendUserID, 
                Subject, 
                DateSent, 
                Message, 
                SubscriberCount
            FROM dbo.Notifications
            ORDER BY DateSent DESC
        `);

        // Map SQL data to match the Frontend UI's expected format
        const formattedData = result.recordset.map(row => {
            
            // Format the SQL DateTime into "YYYY-M-D<br>hh:mm AM/PM"
            const d = new Date(row.DateSent);
            const yyyy = d.getFullYear();
            const m = d.getMonth() + 1; // Months are zero-indexed
            const day = d.getDate();
            
            let hh = d.getHours();
            const mm = d.getMinutes().toString().padStart(2, '0');
            const ampm = hh >= 12 ? 'PM' : 'AM';
            
            hh = hh % 12;
            hh = hh ? hh : 12; // '0' hours becomes '12'
            const paddedHour = hh.toString().padStart(2, '0');
            
            const formattedDate = `${yyyy}-${m}-${day}<br>${paddedHour}:${mm} ${ampm}`;

            return {
                id: `log-${row.NotificationID}`,
                datetime: formattedDate,
                subject: row.Subject || 'No Subject',
                // Fallbacks applied for template/staff since they don't explicitly exist in this table schema
                template: 'T1', 
                staff: `User ${row.SendUserID}`, 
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

app.listen(port, () => {
    console.log(`PCC Backend Server running on http://localhost:${port}`);
});