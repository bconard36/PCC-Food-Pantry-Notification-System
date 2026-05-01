/**============================================
 * Author: Billy Conard
 * Date: 04/27/2026
 * Overview: This file contains the password hashing algorithms for PCC's Food Pantry
 * Notification System. Express, bcrypt, and bodyparser are external modules specified in package.json. 
 * node_modules folder is part of .gitignore, so no installation needed upon execution. 
 * NOTE: The password hashing route will be changed as more functionality is added.
 *    - The route to /createAccount is for demo purposes only 
 ============================================*/

// Require & Store Global Modules and Constants
const express = require("express");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");
const dotenv = require("dotenv");
const Database = require("./Database.js");
const User = require("./User.js")
const saltRounds = 10;
const errorMsg = "Invalid Inputs. Please try again."

// Store express 
const app = express();

const db = new Database();


// Body-parser middleware 
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

// Static middleware
app.use("/", express.static(__dirname + "/../frontEnd"));


// POST route for account form submission
app.post("/createAccount", async (req, res) => {

    // Validate password inputs first before hashing 
    const firstName = req.body["first-name"];
    const lastName = req.body["last-name"];
    const username = req.body.username;
    const email = req.body.email;
    const password = req.body.password;
    const confirmPassword = req.body["confirm-password"];
    const role = "Subscriber";
    if (password !== confirmPassword) {
        console.log(errorMsg);
        return res.send("Passwords do not match.");
    }

    let hashedPassword;
    // Try/catch blocks for async bcrypt.hash method
    try {
        hashedPassword = await bcrypt.hash(confirmPassword, saltRounds);
    } catch (err) {
        console.error("Error hashing password.", err);
        res.send("Error Occurred. Please Try Again.")
        return;
    }

    const user = new User(
        firstName, 
        lastName, 
        username, 
        email, 
        hashedPassword, 
        role);

    try {
        await db.addUser(user);
        return res.send("Success! New User Created!")
    } catch (err) {
        console.error("User creation failed:", err)
        return res.send("User creation failed. Email or username may already exist.")
    }
});

app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000')
});