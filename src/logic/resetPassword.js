/**================================================================================
 * resetPassword.js
 * Author: Billy Conard 
 * Date: 06/01/2026
 * Overview: This file contains the ResetPassword class, which handles all password 
 * reset functionality for the PCC Food Pantry Notification System. This includes 
 * generating secure tokens, sending reset emails, validating tokens, and updating
 * passwords in the database. Routes are registered in server.js and delegate to 
 * the methods in this class.
 ================================================================================*/

 // Global Constants and Modules
 const crypto = require("crypto");
 const express = require("express");
 const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Basic email format validation
 const SendEmail = require('./Mailer.js');
 const emailer = new SendEmail();
 const bcrypt = require("bcrypt");
 const saltRounds = 10;
 const { validatePassword } = require("../utilities/passwordValidation.js");


 module.exports = class ResetPassword {
      constructor(database) {
         this.database = database;
         this.sendEmail = new SendEmail();
      }

      /**
       * Generates a secure random token for password reset that is sent via email 
       * Uses the built-in crypto module to create a secure byte string 
       * Converts it to a hexadecimal string for storage and transmission.
       * @param {Number} length - number of random bytes to generate
       * @returns {String} - Hexadecimal token string 
       */
      async generateToken(length) {
         const token = await crypto.randomBytes(length).toString("hex");
         return token;
      }

      /**
       * Validates the email format and checks if the email exists in the database.
       * If valid, generates a secure token, saves it to the database with a 15-minute expiry,
       * and sends a password reset email to the user via Mailer.js 
       * @param {Object} req - Express request object - expects req.body.email
       * @param {Object} res - Express response object
       * @returns - Sends 200 on success, 500 on error
       */
      async sendResetEmail(req, res) {
         try {
            // Validate email format first 
            const email = req.body.email;
            if (email === "" || !emailRegex.test(email)) {
               console.error("Invalid email address."); // Replace with #error-message 
               return;
            }

            const emailCheck = await this.database.checkEmail(email); // Check if email exists in database
            const userEmail = emailCheck[0].Email; // Result will be an array - store just the email address

            if (!emailCheck) {
               console.error("Email address not found."); // Replace with #error message 
               return;
            }

            const token = await this.generateToken(32); // Generate a secure token
            await this.database.saveResetToken(userEmail, token); 

            emailer.sendPasswordReset(userEmail, token);

            console.log(`Email found: ${email}`);
            console.log(`Generated token: ${token}`);
            return res.sendStatus(200);
         } catch (err) {
            console.error(err);
            return res.sendStatus(500);
         }  
      }

      /**
       * Handles the GET request when a user clicks the password reset link in their email.
       * Validates that the token in the query string exists in the database and has not expired.
       * If valid, renders the reset-password EJS form with the token embedded.
       * If invalid or expired, redirects the user to the login page.
       * @param {Object} req - Express request object; expects req.query.token
       * @param {Object} res - Express response object
       * @returns  - Renders reset-password view or redirects to /
       */
      async getResetForm(req, res) {
         // Is the token valid and unexpired?
         try {
            const token = req.query.token;
            const tokenCheck = await this.database.validateEmailToken(token); // Handles query for token match and unexpired time

            console.log(tokenCheck); // Result will be an array
            if (tokenCheck.length < 1) {
               res.redirect("/");
               return;
            }

            return res.render("reset-password", { token: token });
         } catch (err) {
            console.error(err);
            throw err;
         }
      }

      /**
       * Handles the POST request when a user submits their new password.
       * Validates the token one final time, checks password complexity requirements,
       * hashes the new password with bcrypt, updates the database, and clears the 
       * reset token and expiry. Will redirect to login on success (in progress - BC 06/02/2026).
       * @param {Object} req - Express request object; expects req.body.token, 
       *                       req.body["reset-password"], req.body["confirm-reset-password"]
       * @param {Object} res - Express response object
       * @returns - Sends 200 on success, 401 on validation failure, 500 on error
       */
      async resetPassword(req, res) {
         try {
            console.log("Req.body ", req.body);
            // Validate token one more time 
            const token = req.body.token;
            const tokenCheck = await this.database.validateEmailToken(token);
            
            if (tokenCheck.length < 1) {
               res.redirect("/");
               res.sendStatus(500);
               return;
            }

            const password = req.body["reset-password"];
            const passwordConfirm = req.body["confirm-reset-password"];

            console.log(password, passwordConfirm);
            const passwordCheck = validatePassword(password, passwordConfirm);

            if (!passwordCheck.valid) {
               console.log("Invalid passwords. Please try again.");
               res.sendStatus(401);
               return;
            }

            const newHash = await bcrypt.hash(password, saltRounds);
            const hashUpdateConfirm = await this.database.updatePasswordHash(newHash, token);

            if (!hashUpdateConfirm) {
               console.log("Error updating password");
               return;
            } 

            const removeToken = await this.database.removeResetToken(token);

            if (!removeToken) {
               console.log("Error removing token from DB.");
               res.sendStatus(401);
               return;
            }

            res.sendStatus(200);

         } catch (err) {
            console.error(err);
            throw err;
         }
      }
 }