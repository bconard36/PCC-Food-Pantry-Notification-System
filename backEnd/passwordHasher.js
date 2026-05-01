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
const Database = require("./Database.js")
const saltRounds = 10;
const errorMsg = "Invalid Inputs. Please try again."

// Store express 
const app = express();

const db = new Database();

if (!db) {
    console.error(error)
} else {
    console.log('Connected to Database!');
}


// Body-parser middleware 
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

// Static middleware
app.use("/", express.static(__dirname + "/../frontEnd"));



// POST route for account form submission
// FOR DEMO PURPOSES ONLY. Route will be modified. 
app.post("/createAccount", async (req, res) => {
    // Validate password inputs first before hashing 
    const password = req.body.password
    const confirmPassword = req.body["confirm-password"];
    if (password !== confirmPassword) {
        console.log(errorMsg);
        return;
    }
    // Try/catch blocks for async bcrypt.hash method
    try {
        const hash = await bcrypt.hash(confirmPassword, saltRounds);
        console.log(hash);
        res.send(hash);
    } catch (err) {
        console.error("Error hashing password.", err);
    }
});

app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000')
});