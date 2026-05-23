/*
Author: Nelson Jeffers
Date: 5/1/2026
Overview: This Javascript file implements a server for webpage access.
*/

import express from 'express';
import NotificationController from './NotificationController.js'
import SqlServer from '../database/database.js';
import SendEmail from './mailer.js';
import dotenv from 'dotenv';
import session from 'express-session';

dotenv.config();

/**
 * Main server
 * Configures middleware, routes, and startup
 */
class Server {
    constructor(port = 3000) {
        this.app = express();
        this.port = process.env.PORT || port;
        this.database = new SqlServer();
        this.sendEmail = new SendEmail();
        this.controller = new NotificationController(this.database, this.sendEmail);
    }

    async initialize() {
        await this.database.connect();
        this.configureMiddleware();
        this.configureViews();
        this.configureRoutes();
    }

    configureMiddleware() {
        this.app.use(express.static('../frontEnd/public'));
        this.app.use(express.json());
        this.app.use(express.urlencoded({ extended: true}));
        this.app.use(session({
            secret: process.env.SESSION_SECRET,
            resave: false,
            saveUninitialized: false,
            cookie: { secure: false }
        }));
        //Temporary Login Feature
        this.app.use((req, res, next) => {
            req.session.user = {
                userId: 20
            };
            next();
        });
    }

    configureViews() {
        this.app.set('views', '../frontEnd/views');
        this.app.set('view engine', 'ejs');
    }

    configureRoutes() {
        this.app.get('/', (req,res) =>
            this.controller.showForm(req, res)
        );

        this.app.post('/confirmation', (req, res) =>
            this.controller.submitNotification(req, res)
        );
    }

    start() {
        this.app.listen(this.port, () => {
            console.log(`Server is up, running on ${this.port}`);
        });
    }
}

const server = new Server();
await server.initialize();
server.start();