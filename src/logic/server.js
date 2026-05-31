/**================================================================================
 * Author: Billy Conard, Nelson Jeffers, Jackson Kelley
 * Date: 05/25/26
 * Overview: This file contains the main Express server configuration logic for the PCC 
 * Food Pantry Notification System. 
 * 
 * Database credentials are managed through a .env file, with a corresponding
 * .env.example file provided as a setup reference.
 * 
 * The current implementation routes successful submissions to a static HTML
 * page, with plans to transition to a dynamic dashboard in future development. 
  ===============================================================================*/

// Require & Store Global Modules and Constants
const express = require("express");
const bcrypt = require("bcrypt");
const cors = require("cors"); // CORS middleware for handling cross-origin requests - Jackson
const session = require("express-session"); // Session middleware - Nelson
const dotenv = require("dotenv");
const path = require("path"); // Built-in node module for handling file paths
const saltRounds = 10; // Number of salt rounds using bcrypt hashing 

// FIXED: Tell dotenv exactly where to find the .env file (2 levels up in the root folder)
dotenv.config({ path: path.join(__dirname, "..", "..", ".env") });

// Database and User Imports - Billy 
const Database = require("../database/Database.js");
const User = require("./User.js");

// Controllers - Nelson and Jackson 
const NotificationController = require("./NotificationController.js"); // Path from Jackson's file - modify as needed
const NotificationManager = require("./NotificationManager.js"); // Path from Jackson's file - modify as needed
const UserController = require("./UserController.js"); // Path from Jackson's file - modify as needed 

// Global Constants for Validation
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Basic email format validation
const usernameRegex = /^[a-zA-Z0-9_-]+$/; // Letters, numbers, underscores, and hyphens allowed
const nameRegex = /^[a-zA-Z'-]+$/; // Only letters allowed
const specialCharRegex = /[!@#$%^&*(),.?":{}|<>]/; // Regular expression to check for special characters
const numberRegex = /\d/; // Regular expression to check for numbers
const upperCaseRegex = /[A-Z]/; // Regular expression to check for upper case letters
const passwordLength = { 
    min: 12, 
    max: 20 
}; // Password length requirements

// Store express 
const app = express();

// Create one shared Database instance 
const db = new Database();

// Connect to the database to adhere to updated Database.js file
db.connect()
    .then(() => {
        console.log("Database connected successfully.");
    })
    .catch((err) => {
        console.error("Database connection failed:", err);
    })

// Create Controllers 
const notificationManager = new NotificationManager(db);
const notificationController = new NotificationController(db);
const userController = new UserController(db);

// Enable CORS for all routes - Jackson
app.use(cors());

// Built-in Express Parsing - Nelson
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session middleware for session management 
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: false 
    } // Set to true if using HTTPS
}));

// View Engine Setup for EJS Templating 
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "..", "..", "frontEnd", "views"));

// Static middleware to serve static HTML files from frontEnd 
app.use(express.static(path.join(__dirname, "..", "..", "frontEnd", "public")));

// Page Routes - Billy
// Home Route
app.get("/", (req, res) => {
    res.render("index");
});

// Create Account Page
app.get("/create-account", (req, res) => {
    res.render("create-account");
});

// Dashboard Page 
app.get("/dashboard", (req, res) => {
    if (!req.session.user) {
        res.redirect("/");
    } else {
        res.render("dashboard", { 
            user: req.session.user
        });
    }
});

// Require Login for Notification Routes 
const requireLogin = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect("/");
    }
    next();
}

// Require Admin Middleware to secure restricted pages
const requireAdmin = (req, res, next) => {
    if (!req.session.user || req.session.user.role.toLowerCase() !== "admin") {
        return res.redirect("/dashboard"); // Kick non-admins back to the dashboard
    }
    next();
}

// Notification Form Page - Nelson
app.get("/send-notification", requireLogin, (req, res) => {
    notificationManager.showForm(req, res);
});

// ADDED: Review Notifications Route (Admin Only)
app.get("/notifications-review", requireAdmin, (req, res) => {
    res.render("notifications-review", { user: req.session.user });
});

// ADDED: Create Templates Route (Admin Only)
app.get("/create-templates", requireAdmin, (req, res) => {
    res.render("create-templates", { user: req.session.user });
});

// Login and Account Creation Routes - Billy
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

        /**
         * Shared validation methods for Login
         * confirmObj handles the existence of a returned record 
         * If false, no record is returned, and error is handled
         * passwordCheck is an asynchronous comparison of the password input and the hashed password
         * If no match, error is handled
         */
        const confirmObj = (check) => {
            if (!check) {
                console.error("Invalid Username or Password.");
                res.sendStatus(401);
                return false;
            } else {
                return true;
            }
        }

        const passwordCheck = async (password, hashedPassword, UserID, name, role) => {
            const passwordMatch = await bcrypt.compare(password, hashedPassword);

            if (!passwordMatch) {
                console.error("Invalid Username or Password.");
                res.sendStatus(401); 
                return false;
            } else {
                req.session.user = {
                    userId: UserID,
                    firstName: name,
                    role: role
                };
                // const user = await db.fetchUser(username); // Potential for session management - commented out for now. 
                res.json({
                    response: "200",
                    firstName: name,
                    role: role
                });

                return true;
            }
        }

        
        // If user input is a username
        if (isUsername) {
            const username = req.body.username;
            const password = req.body.password;

            /* 
             * Store result of username query 
             * Result will be an array (recordset)
             * Checking first array element (zero index) with properties of username and password hash 
            **/
            let userCheck = await db.checkUser(username); // Await username check in DB
            const userConfirm = userCheck[0]; // Store first record in resultset 

            // Ensure a username object is returned (handles undefined from an empty query result)
            if (!confirmObj(userConfirm)) {
                console.error("Invalid Username or Password.");
                return false;
            };

            // Store PasswordHash propety of userConfirm object
            const hashedPassword = userConfirm.PasswordHash;

            // Compare password hashes 
            // Password check performed in method 
            await passwordCheck(password, hashedPassword, userConfirm.UserID, userConfirm.FirstName, userConfirm.Role);

        // If user input is an email address
        } else if (isEmail) {
            const email = req.body.username; // Username confirmed as first property name 
            const password = req.body.password;
            
            // Same concepts as above, store array result and check property values 
            let emailCheck = await db.checkEmail(email);
            const emailConfirm = emailCheck[0];

            if (!confirmObj(emailConfirm)) {
                console.error("Invalid Username or Password.");
                return;
            };

            const hashedPassword = emailConfirm.PasswordHash;
            await passwordCheck(password, hashedPassword, emailConfirm.UserID, emailConfirm.FirstName, emailConfirm.Role);
        } else {
            res.sendStatus(401);
        }
    } catch (err) {
        console.error(err);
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
    const firstName = req.body["first-name"];
    const lastName = req.body["last-name"];
    const username = req.body.username;
    const email = req.body.email;
    const password = req.body.password;
    const confirmPassword = req.body["confirm-password"];
    const role = "Subscriber"; // SQL handles CHECK on this, hard-code default value
    const isFirstName = nameRegex.test(firstName);
    const isLastName = nameRegex.test(lastName);
    const isEmail = emailRegex.test(email);
    const isUsername = usernameRegex.test(username);
    const isPasswordComplex = upperCaseRegex.test(password) 
                            && numberRegex.test(password) 
                            && specialCharRegex.test(password);
    const isPasswordLengthValid = password.length >= passwordLength.min 
                                && password.length <= passwordLength.max;
    const doPasswordsMatch = password === confirmPassword;

    /**
     * Server-Side Validation for Create Account Form 
     * Performs similar validation to client-side validation on all form inputs
     * Prevents form submission with invalid values 
     * Once all inputs are validated, the password is hashed 
     */
    if (!isFirstName || !isLastName) {
        console.log("Invalid name input.");
        return res.sendStatus(401);
    }

    if (!isUsername || !isEmail) {
        console.log("Invalid username or email input.");
        return res.sendStatus(401);
    }

    if (!isPasswordComplex || !isPasswordLengthValid) {
        console.log("Password does not meet complexity requirements.");
        return res.sendStatus(401); 
    }


    // Once formatting and length requirements are met, ensure password and confirm password match 
    if (!doPasswordsMatch) {
        console.log("Invalid Username or Password.");
        return res.sendStatus(401); 
    }

    /**
     * Hash the password and return the hash
     * Await needed to ensure proper error handling and hashing 
     * Store hashedPassword OUTSIDE of try/catch
     */
    let hashedPassword;
    try {
        hashedPassword = await bcrypt.hash(confirmPassword, saltRounds);
    } catch (err) {
        console.error("Error hashing password.", err);
        res.sendStatus(500); 
        return;
    }
    /**
     * Create a new User using the User constructor
     * Only store the hashed password
     * Remember to pass in role
     */
    const user = new User(
        firstName, 
        lastName, 
        username, 
        email, 
        hashedPassword, 
        role);

    /**
     * AWAIT the results from db.addUser() to ensure proper data handling
     */ 
    try {
        await db.addUser(user); // Invoke addUser() from Database.js
        return res.sendStatus(200); 
    } catch (err) {
        console.error("User creation failed:", err);
        return res.sendStatus(500); 
    }
});

// Notification Routes - Nelson
// Submit Notification 
app.post("/confirmation", (req, res) => {
    notificationManager.submitNotification(req, res);
});

// API Routes - Jackson (paths from Jackson's file - modify as needed )
// Authentication API 
app.post("/api/register", (req, res) => { 
    userController.register(req, res);
});

app.post("/api/login", (req, res) => {
    userController.login(req, res);
});

// Notifications API
app.get("/api/notifications", (req, res) => {
    notificationController.getNotifications(req, res);
});

app.post("/api/notifications", (req, res) => {
    notificationController.resendNotification(req, res);
});

// Templates API
app.get("/api/templates", (req, res) => {
    notificationController.getTemplates(req, res);
});

app.post('/api/templates', (req, res) => {
    notificationController.saveTemplate(req, res);
});

app.delete('/api/templates/:id', (req, res) => {
    notificationController.deleteTemplate(req, res)
});

// Start Server - Change to .env variable
app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000');
});
