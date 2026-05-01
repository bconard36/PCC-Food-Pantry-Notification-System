/**============================================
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
 ============================================*/

// Require & Store Global Modules and Constants
const express = require("express");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");
const dotenv = require("dotenv");
const Database = require("./Database.js");
const User = require("./User.js")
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
app.use("/", express.static(path.join(__dirname, "..", "frontEnd")));

// GET route for dashboard routing - sends proper path for dashboard.html
// Server serves the destination page in GET route (Fifth Action)
app.get("/dashboard", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontEnd" ,"dashboard.html"));
});


// POST route for account login 
app.post("/accountLogin", async (req, res) => {
    const username = req.body.username;
    // Compare username before password
    try {
        // Store result of username query 
        let userCheck = await db.checkUser(username);

        // Result will be an array
        // If length is 0, invalid username
        if (userCheck.length === 0) {
            console.error("Invalid Username.")
            res.send('Error Logging In. Please try again.');
            return;
        }

        // Retrieve hashedPassword from userCheck 
        // First item in array [0], accessing the PasswordHash property
        const hashedPassword = userCheck[0].PasswordHash;
        const password = req.body.password;

        // Compare password hashes 
        const passwordMatch = await bcrypt.compare(password, hashedPassword);
        if (!passwordMatch) {
            console.error("Invalid Password. Please try again.");
            res.send('Error Logging In. Please Try Again')
            return;
        } else {
            try {
                // const user = await db.fetchUser(username); // Potential for session management - commented out for now. 
                res.redirect("/dashboard");
            } catch (err) {
                console.error(err);
                res.send('Error Logging In. Please try again.');
                return;
            }
        }
    } catch (err) {
        console.error(err);
        throw err;
    }
});

// POST route for account form submission
// Browser submits from data via POST (First Action)
app.post("/createAccount", async (req, res) => {

    // Constants for Form Data
    // Bracket notation used when necessary (i.e. hyphenated form names)
    const firstName = req.body["first-name"];
    const lastName = req.body["last-name"];
    const username = req.body.username;
    const email = req.body.email;
    const password = req.body.password;
    const confirmPassword = req.body["confirm-password"];
    // Default role is Subscriber in Users table 
    // CHECK CONSTRAINTS added to Role column in users table 
    // Pass "Subscriber" in for the role because a user cannot select their own
    const role = "Subscriber";

    // Server processes the form data (Second Action)
    // Validate password inputs first before hashing
    if (password !== confirmPassword) {
        console.log("Invalid Inputs. Please try again.");
        return res.send("Passwords do not match.");
    }
    /**
     * Hash the password and return the hash
     * Try/catch blocks for async bcrypt.hash method
     * Await needed to ensure proper error handling and hashing 
     * Store hashedPassword OUTSIDE of try/catch
     */
    let hashedPassword;
    try {
        hashedPassword = await bcrypt.hash(confirmPassword, saltRounds);
    } catch (err) {
        console.error("Error hashing password.", err);
        res.send("Error Occurred. Please Try Again.")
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
     * Need to use AWAIT here! db cannot add user until email and 
     * username strings are validated as unique, so try to add the user
     * but await the results before executing.
     */
    try {
        await db.addUser(user); // Invoke addUser() from Database.js
        return res.redirect("/index.html")  // Server sends a redirect response (Third Action), then browser redirects with an automatic GET request (Fourth Action)
    } catch (err) {
        console.error("User creation failed:", err)
        return res.send("User creation failed. Email or username may already exist.")
    }
});

app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000')
});