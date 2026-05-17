/**
 * @file server.js
 * @overview Initializes the Express server, configures middleware to serve 
 * frontend static files, and maps endpoints to respective controllers.
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const Database = require('./database/Database');
const NotificationController = require('./controllers/NotificationController');
const UserController = require('./controllers/UserController');
require('dotenv').config();

/**
 * Class representing the main Express Server.
 */
class Server {
    /**
     * Creates a server instance.
     * @param {number|string} port - The port number the server will listen on.
     */
    constructor(port = 3000) {
        this.app = express();
        this.port = process.env.PORT || port;
        this.database = new Database();
        this.notificationController = new NotificationController(this.database);
        this.userController = new UserController(this.database);
    }

    /**
     * Initializes the server setup asynchronously.
     * @returns {Promise<void>}
     */
    async initialize() {
        this.configureMiddleware();
        this.configureRoutes();
    }

    /**
     * Configures Express middleware including CORS, JSON parsing, and static file serving.
     */
    configureMiddleware() {
        this.app.use(cors());
        this.app.use(express.json());
        this.app.use(express.urlencoded({ extended: true }));
        
        // Serve the frontend directory, forcing localhost:3000/ to load notifications-review.html
        this.app.use(express.static(path.join(__dirname, '../frontEnd'), { index: 'notifications-review.html' }));
    }

    /**
     * Maps API route endpoints to their controller methods.
     */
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
        this.app.post('/api/notifications', (req, res) =>
            this.notificationController.resendNotification(req, res)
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

    /**
     * Starts the Express server listening on the configured port.
     */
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