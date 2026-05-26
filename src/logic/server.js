/**================================================================================
 * Author: Billy Conard
 * Date: 04/30/2026
 * Overview: This file configures the server and defines the POST route for handling
 * createAccount form submissions for the PCC Food Pantry Notification System.
 * 
 * Database credentials are managed through a .env file, with a corresponding
 * .env.example file provided as a setup reference.
 * 
 * The current implementation routes successful submissions to a static HTML
 * page, with plans to transition to a dynamic dashboard in future development. 
  ===============================================================================*/

// Require & Store Global Modules and Constants
const express = require("express");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");
const Database = require("../database/Database.js");
const User = require("./User.js")
const saltRounds = 10;
const path = require("path"); // Built-in node module for handling file paths

// Notification System Imports - Nelson 
// const NotificationController = require("./NotificationController.js"); // Import NotificationController
// const SqlServer = require("../database/database.js");
// const SendEmail = require("./mailer.js");

// Notification Log Imports - Jackson
// const NotificationLogController = require("./controllers/NotificationController.js");
// const UserController = require("./controllers/UserController.js");
const session = require("express-session");
const dotenv = require("dotenv");
dotenv.config();

// Global Constants for Validation
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Basic email format validation
const usernameRegex = /^[a-zA-Z0-9_-]+$/; // Letters, numbers, underscores, and hyphens allowed
const nameRegex = /^[a-zA-Z'-]+$/; // Only letters allowed
const specialCharRegex = /[!@#$%^&*(),.?":{}|<>]/; // Regular expression to check for special characters
const numberRegex = /\d/; // Regular expression to check for numbers
const upperCaseRegex = /[A-Z]/; // Regular expression to check for upper case letters
const passwordLength = { min: 12, max: 20 }; // Password length requirements

// Store express 
const app = express();

// Store Database
const db = new Database();

// Body-parser middleware 
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "..", "..", "frontEnd", "views"));

// Static middleware to serve static HTML files from frontEnd 
app.use(express.static(path.join(__dirname, "..", "..", "frontEnd", "public")));

// Session middleware for session management 
// app.use(session({
//     secret: process.env.SESSION_SECRET,
//     resave: false,
//     saveUninitialized: false,
//     cookie: { secure: false } // Set to true if using HTTPS
// }));

// GET route for login page routing
app.get("/", (req, res) => {
    res.render("index");
});

// GET route for create account page routing 
app.get("/create-account", (req, res) => {
    res.render("create-account");
});

// GET route for dashboard routing - sends path for dashboard.html
app.get("/dashboard", (req, res) => {
    res.render("dashboard");
});

// Notification Routes - Nelson
// const sqlServer = new SqlServer();
// const sendEmail = new SendEmail();
// const controller = new NotificationController(sqlServer, sendEmail);

// app.get("/send-notification", (req, res) => controller.showForm(req, res));
// app.post("/confirmation", (req, res) => controller.submitNotification(req, res));

// Notification Log Routes - Jackson
// app.get("/api/notifications", (req, res) => {}); 
// app.post("/api/notifications", (req, res) => {}); 
// app.get("/api/templates", (req, res) => {}); 
// app.post("/api/templates", (req, res) => {}); 
// app.delete("/api/templates/:id", (req, res) => {});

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

        const passwordCheck = async (password, hashedPassword, name, role) => {
            const passwordMatch = await bcrypt.compare(password, hashedPassword);

            if (!passwordMatch) {
                console.error("Invalid Username or Password.");
                res.sendStatus(401); 
                return false;
            } else {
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
            await passwordCheck(password, hashedPassword, userConfirm.FirstName, userConfirm.Role);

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
            await passwordCheck(password, hashedPassword, emailConfirm.FirstName, emailConfirm.Role);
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

app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000');
});