/**================================================================================
 * server.js
 * Overview: Initializes the Express server, configures middleware, and maps
 * endpoints to the NotificationController and UserController.
 =================================================================================*/
const express = require('express');
const cors = require('cors');
const Database = require('./database/Database');
const NotificationController = require('./controllers/NotificationController');
const UserController = require('./controllers/UserController');
require('dotenv').config();

class Server {
    constructor(port = 3000) {
        this.app = express();
        this.port = process.env.PORT || port;
        this.database = new Database();
        this.notificationController = new NotificationController(this.database);
        this.userController = new UserController(this.database);
    }

    async initialize() {
        this.configureMiddleware();
        this.configureRoutes();
    }

    configureMiddleware() {
        this.app.use(cors());
        this.app.use(express.json());
        this.app.use(express.urlencoded({ extended: true }));
    }

    configureRoutes() {
        // --- Authentication Routes ---
        this.app.post('/api/register', (req, res) => 
            this.userController.register(req, res)
        );
        
        this.app.post('/api/login', (req, res) => 
            this.userController.login(req, res)
        );

        // --- Notification Routes ---
        this.app.get('/api/notifications', (req, res) =>
            this.notificationController.getNotifications(req, res)
        );

        // --- Template Routes ---
        this.app.get('/api/templates', (req, res) =>
            this.notificationController.getTemplates(req, res)
        );

        this.app.post('/api/templates', (req, res) =>
            this.notificationController.saveTemplate(req, res)
        );

        this.app.delete('/api/templates/:id', (req, res) =>
            this.notificationController.deleteTemplate(req, res)
        );
    }

    start() {
        this.app.listen(this.port, () => {
            console.log(`Server is up, running on http://localhost:${this.port}`);
        });
    }
}

const server = new Server();
server.initialize().then(() => {
    server.start();
});