/**================================================================================
 * Author: Billy Conard, Nelson Jeffers, Jackson Kelley
 * Date: 05/25/26
 * Overview: This file contains the main Express server configuration logic for the PCC 
 * Food Pantry Notification System. 
 * 
 * Central page for back-end logic and routing for the PCC Food Pantry Notification System.
 * All server-side routes, imported modules, and required packages are housed here.
 * 
 * Database and server credentials are managed through a .env file, with 
 * a corresponding .env.example file provided as a setup reference.
  ===============================================================================*/

// Require and Store Global Modules and Constants 
const express = require("express");
const bcrypt = require("bcrypt");
const cors = require("cors");
const session = require("express-session");
const dotenv = require("dotenv");
const path = require("path");
const saltRounds = 10;

dotenv.config({ path: path.join(__dirname, "..", "..", ".env") });

// Import Necessary JS Files from src root folder 
const Database = require("../database/Database.js");
const User = require("./User.js");
const NotificationController = require("./NotificationController.js");
const NotificationManager = require("./NotificationManager.js");
const UserController = require("./UserController.js");
const { validatePassword } = require("../utilities/passwordValidation.js");
const PasswordResetController = require("./resetPassword.js");

// Constants for input validation
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; 
const usernameRegex = /^[a-zA-Z0-9_-]+$/; 
const nameRegex = /^[a-zA-Z'-]+$/; 
const specialCharRegex = /[!@#$%^&*(),.?":{}|<>]/; 
const numberRegex = /\d/; 
const upperCaseRegex = /[A-Z]/; 
const passwordLength = { min: 12, max: 20 };

// Store Express
const app = express();

// Create one shared Database instance
const db = new Database();

// Connect to the database
db.connect()
    .then(() => console.log("Database connected successfully."))
    .catch((err) => console.error("Database connection failed:", err));

// Create new Module Objects 
const notificationManager = new NotificationManager(db);
const notificationController = new NotificationController(db);
const userController = new UserController(db);
const passwordResetController = new PasswordResetController(db);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
}));

// View Engine Setup for EJS Templating
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "..", "..", "frontEnd", "views"));

// Static middleware to serve frontEnd public files 
app.use(express.static(path.join(__dirname, "..", "..", "frontEnd", "public")));


const requireLogin = (req, res, next) => {
    if (!req.session.user) return res.redirect("/");
    next();
}

const requireAdmin = (req, res, next) => {
    if (!req.session.user || req.session.user.role.toLowerCase() !== "admin") return res.redirect("/dashboard");
    next();
}

// ==========================================
// Routes
// ==========================================

// Home Route
app.get("/", (req, res) => res.render("index"));

// Create Account Page 
app.get("/create-account", (req, res) => res.render("create-account"));

// Dashboard Page 
// Use req.session.user to ensure proper dashboard access 
app.get("/dashboard", async (req, res) => {
    if (!req.session.user) {
        res.redirect("/");
    } else {
        const lists = await db.fetchSubscriberLists();
        let userPreferences = [];
        res.render("dashboard", { user: req.session.user, lists, userPreferences });
    }
});

app.get("/send-notification",  requireAdmin, (req, res) => notificationManager.showForm(req, res));
app.get("/notifications-review", requireAdmin, (req, res) => res.render("notifications-review", { user: req.session.user }));
app.get("/create-templates", requireAdmin, (req, res) => res.render("create-templates", { user: req.session.user }));

/**
 * POST route for accountLogin form submission  
 * @param {Object} req - The request object containing the form data in req.body 
 * @param {Object} res - The response object used to send status codes and responses 
 * This route performs the following steps: 
 * 1. Creates two shared validation methods:
 *      - one for confirming the presence of a returned user object
 *      - another for comparing the password input with the stored hashed password 
 * 2. Validates username input to determine email or username formatting 
 * 3. Queries the database for a user record matching the username or email input 
 * 4. If a user record is returned, the password input is compared to the stored hash using bcrypt.compare()
 * If the password matches, a success response is sent with the user's first name for a personalized dashboard on the client-side
 * If any validation step fails, an appropriate error message and status code are logged and sent, respectively  
 */
app.post("/accountLogin", async (req, res) => {
    try {
        const isEmail = emailRegex.test(req.body.username);
        const isUsername = usernameRegex.test(req.body.username);

        /*
         * Shared validation methods for Login - confirmObj and passwordCheck
         * confirmObj handles the existence of a returned record 
         * If false, no record is returned, and error is handled
         * passwordCheck is an asynchronous comparison of the password input and the hashed password
         * If no match, error is handled
         */
        const confirmObj = (check) => {
            if (!check) {
                res.sendStatus(401);
                return false;
            }
            return true;
        }

        const passwordCheck = async (password, hashedPassword, UserID, name, role) => {
            const passwordMatch = await bcrypt.compare(password, hashedPassword);
            if (!passwordMatch) {
                res.sendStatus(401); 
                return false;
            } else {
                req.session.user = { userId: UserID, username: req.body.username, firstName: name, role: role };
                res.json({ response: "200", firstName: name, role: role });
                return true;
            }
        }
        
        /*
         * Handles login input validation to allow for username or email input values 
         * Store result of username and email queries 
         * Result will be an array (recordset)
         * Checking first array element (zero index) with properties passed as parameters in passwordCheck()
         */ 
        if (isUsername) {
            let userCheck = await db.checkUser(req.body.username); // Await username check in DB
            if (!confirmObj(userCheck[0])) return false; // Ensure a username object is returned (handles undefined from an empty query result)
            await passwordCheck(req.body.password, userCheck[0].PasswordHash, userCheck[0].UserID, userCheck[0].FirstName, userCheck[0].Role); // Compare password hashes
        } else if (isEmail) {
            let emailCheck = await db.checkEmail(req.body.username);
            if (!confirmObj(emailCheck[0])) return;
            await passwordCheck(req.body.password, emailCheck[0].PasswordHash, emailCheck[0].UserID, emailCheck[0].FirstName, emailCheck[0].Role);
        } else {
            res.sendStatus(401);
        }
    } catch (err) {
        res.sendStatus(401); 
    }
});

/**
 * POST route for createAccount form submission 
 * @param {Object} req - The request object containing form data in req.body
 * @param {Object} res - The response object used to send status codes and responses
 * This route performs the following steps: 
 * 1. Validates first name, last name, username, and email inputs for proper formatting 
 * 2. Validates password complexity and formatting requirements 
 * 3. Hashes the password with 10 salt rounds using bcrypt 
 * 4. Creates a new User object with the validated form data and password hash 
 * 5. Adds a new User to the database using the addUser method from Database.js
 * 6. Handles errors at each step with appropriate console messages and status codes 
 */
app.post("/create-account", async (req, res) => {
    // Constants for Form Data
    // Bracket notation used when necessary (i.e. hyphenated form names)
    const firstName = req.body["first-name"], lastName = req.body["last-name"];
    const username = req.body.username, email = req.body.email;
    const password = req.body.password, confirmPassword = req.body["confirm-password"];
    const role = "Subscriber"; 
    
    /*
     * Server-Side Validation for Create Account Form 
     * Performs similar validation to client-side validation on all form inputs
     * Prevents form submission with invalid values 
     * Once all inputs are validated:
     *  - The password is hashed
     *  - A new User object is created, storing only the password hash
     *  - The new User is added to the database 
     */
    if (!nameRegex.test(firstName) || !nameRegex.test(lastName)) return res.sendStatus(401);
    if (!usernameRegex.test(username) || !emailRegex.test(email)) return res.sendStatus(401);
    if (!(upperCaseRegex.test(password) && numberRegex.test(password) && specialCharRegex.test(password))) return res.sendStatus(401); 
    if (password.length < passwordLength.min || password.length > passwordLength.max) return res.sendStatus(401);
    if (password !== confirmPassword) return res.sendStatus(401); 

    try {
        const hashedPassword = await bcrypt.hash(confirmPassword, saltRounds);
        const user = new User(firstName, lastName, username, email, hashedPassword, role);
        await db.addUser(user); 
        return res.sendStatus(200); 
    } catch (err) {
        return res.sendStatus(500); 
    }
});


app.post("/confirmation", (req, res) => notificationManager.submitNotification(req, res));
app.post("/api/register", (req, res) => userController.register(req, res));
app.post("/api/login", (req, res) => userController.login(req, res));
app.get("/api/notifications", (req, res) => notificationController.getNotifications(req, res));
app.post("/api/notifications", (req, res) => notificationController.resendNotification(req, res));
app.get("/api/templates", (req, res) => notificationController.getTemplates(req, res));
app.post('/api/templates', (req, res) => notificationController.saveTemplate(req, res));
app.delete('/api/templates/:id', (req, res) => notificationController.deleteTemplate(req, res));

/**
 * Connects Subscriber list editor to the server
 */
app.get("/manage-lists", requireLogin, async (req,res) => {
    const lists = await db.fetchSubscriberLists();

    let userPreferences = [];

    try {
        userPreferences = JSON.parse(req.session.user.preferences || "[]");
    } catch (err) {
        userPreferences = [];
    }

    res.render("manage-lists", {
        user: req.session.user,
        lists,
        userPreferences
    });
});

app.post("/manage-lists/create", requireLogin, async (req, res) => {
    const listName = req.body.listName?.trim();
    if (!listName) {
        return res.status(400).send("List name required");
    }
    await db.createSubscriberList(listName);

    res.redirect("/manage-lists");
});

app.post("/api/users/:id/preferences", async (req, res) => {

    const userId = req.params.id;
    const listName = req.body.listName;

    const user = await db.getUserById(userId);

    let prefs = [];

    try {
        prefs = JSON.parse(user.Preferences || "[]");
    } catch {
        prefs = [];
    }

    if (!prefs.includes(listName)) {
        prefs.push(listName);
    }

    await db.updateUserPreferences(userId, prefs);

    res.json({ success: true, preferences: prefs });
});

app.delete('/api/lists/:id', requireAdmin, async (req, res) => {
    try {

        await db.deleteSubscriberList(req.params.id);

        res.json({ success: true });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            success: false,
            error: "Unable to delete list"
        });
    }
});


// ==========================================
// PREFERENCES & ACCOUNT ROUTES
// ==========================================

app.get("/api/user/profile", requireLogin, async (req, res) => {
    try {
        const userData = await db.checkUser(req.session.user.username);
        if (userData && userData.length > 0) {
            res.json({ 
                username: userData[0].Username, 
                email: userData[0].Email,
                phone: userData[0].Phone || '',
                smsOptIn: userData[0].SMS_OptIn,
                preferences: userData[0].Preferences ? JSON.parse(userData[0].Preferences) : ["main_campus", "weekend_pantry", "fresh_produce"]
            });
        } else {
            res.status(404).json({ error: "User not found" });
        }
    } catch (err) {
        res.status(500).json({ error: "Database error" });
    }
});

app.put("/api/user/profile", requireLogin, async (req, res) => {
    try {
        const { username, email, phone, smsOptIn, password } = req.body;
        const userId = req.session.user.userId;

        let hashedPassword = null;
        if (password && password.trim() !== "") {
            const validation = validatePassword(password, password);
            if (!validation.valid) return res.status(400).json({ error: validation.error });
            hashedPassword = await bcrypt.hash(password, saltRounds);
        }

        await db.updateUserProfile(userId, username, email, phone, smsOptIn, hashedPassword);
        req.session.user.username = username;
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: "Failed to update profile" });
    }
});

app.put("/api/user/subscriptions", requireLogin, async (req, res) => {
    try {
        const { subscriptions } = req.body;
        await db.updateUserSubscriptions(req.session.user.userId, JSON.stringify(subscriptions));
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: "Failed to update subscriptions" });
    }
});

app.delete("/api/user/account", requireLogin, async (req, res) => {
    try {
        const { password } = req.body;
        if (!password) return res.status(400).json({ error: "Password is required to confirm deletion." });

        const records = await db.checkUser(req.session.user.username);
        if (records.length === 0) return res.status(404).json({ error: "User not found." });

        const isMatch = await bcrypt.compare(password, records[0].PasswordHash);
        if (!isMatch) return res.status(401).json({ error: "Incorrect password." });

        await db.deleteUserAccount(req.session.user.userId);
        req.session.destroy(); 
        res.json({ success: true });
    } catch (err) {
        res.status(409).json({ error: "Could not delete account. If you are staff, you may have authored templates that prevent deletion." });
    }
});

app.get("/api/dashboard/notifications", requireLogin, async (req, res) => {
    try {
        const userData = await db.checkUser(req.session.user.username);
        if (userData && userData.length > 0) {
            const prefs = userData[0].Preferences ? JSON.parse(userData[0].Preferences) : ["main_campus", "weekend_pantry", "fresh_produce"];
            const notifications = await db.fetchDashboardNotifications(prefs);
            res.json(notifications);
        } else {
            res.json([]);
        }
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch dashboard notifications" });
    }
});

// ==========================================
// Password Reset Routes
// ==========================================

app.post("/reset-password", (req, res) => passwordResetController.sendResetEmail(req, res));
app.get("/reset-password", (req, res) => passwordResetController.getResetForm(req, res));
app.post("/reset-confirm", (req, res) => passwordResetController.resetPassword(req, res));
app.get("/reset-confirm", (req, res) => {
    res.render("reset-confirm");
});


app.listen(process.env.PORT || 3000, () => {
  console.log(`Server is running on http://localhost:${process.env.PORT || 3000}`);
});