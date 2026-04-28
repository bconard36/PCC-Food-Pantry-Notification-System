/**
 * Author: Billy Conard
 * Date: 04/24/2026
 * Overview: This file contains the password hashing algorithms for PCC's Food Pantry
 * Notification System. Express, bcrypt, and bodyparser are external modules needed. 
 * Ensure to run npm install before testing functionality 
 */

// Require Modules
const express = require("express");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");
const saltRounds = 10;
const errorMsg = "Invalid Inputs. Please try again."

// Store express 
const app = express();

// Body-parser middleware 
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

// Static middleware
app.use("/", express.static(__dirname + "/../frontEnd"));

app.post("/createAccount", async (req, res) => {
    // Validate password inputs first before hashing 
    const password = req.body.password
    const confirmPassword = req.body["confirm-password"];
    if (password !== confirmPassword) {
        console.log(errorMsg);
        return;
    }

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