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
const Database = require("../Data/Database.js");
const User = require("../Data/User.js")
const saltRounds = 10;
const path = require("path"); // Built-in node module for handling file paths

// Store express 
const app = express();

// Store Database
const db = new Database();

// Body-parser middleware 
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

// Static middleware to serve static HTML files from frontEnd 
app.use("/", express.static(path.join(__dirname, "..", "UI")));

// GET route for dashboard routing - sends path for dashboard.html
app.get("/dashboard", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "UI" ,"dashboard.html"));
});


// POST route for account login 
// Modified on 05/08/2026 to allow for email OR username to login, pending authentication
app.post("/accountLogin", async (req, res) => {
    try {
        // Store Regex test values for login input check
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Basic email format validation
        const usernameRegex = /^[a-zA-Z0-9_-]+$/; // Letters, numbers, underscores, and hyphens allowed

        // Confirmed req.body.username is the first value stored 
        // Test the input against each of the Regex strings - Boolean value returned 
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

        const passwordCheck = async (password, hashedPassword) => {
            const passwordMatch = await bcrypt.compare(password, hashedPassword);

            if (!passwordMatch) {
                console.error("Invalid Username or Password.");
                res.sendStatus(401); 
                return false;
            } else {
                // const user = await db.fetchUser(username); // Potential for session management - commented out for now. 
                res.sendStatus(200);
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
            const valid = await passwordCheck(password, hashedPassword);

            if (!valid) {
                console.error("Invalid Username or Password.");
                return false;
            }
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
            const valid = await passwordCheck(password, hashedPassword);
 
            if (!valid) {
                console.error("Invalid Username or Password.");
                return false;
            } else {
                return true;
            }
        } 
    } catch (err) {
        console.error(err);
        res.sendStatus(401); 
    }
});

// POST route for account form submission
app.post("/createAccount", async (req, res) => {

    // Constants for Form Data
    // Bracket notation used when necessary (i.e. hyphenated form names)
    const firstName = req.body["first-name"];
    const lastName = req.body["last-name"];
    const username = req.body.username;
    const email = req.body.email;
    const password = req.body.password;
    const confirmPassword = req.body["confirm-password"];
    const role = "Subscriber"; // SQL handles CHECK on this, hard-code default value

    // Validate password inputs first before hashing
    if (password !== confirmPassword) {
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

    // AWAIT the results from db.addUser() to ensure proper data handling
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