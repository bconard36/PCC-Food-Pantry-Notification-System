/**================================================================================
 * resetPassword.js
 * Author: Billy Conard 
 * Date: 06/01/2026
 * Overview: 
 ================================================================================*/
 const crypto = require("crypto");
 const express = require("express");
 const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Basic email format validation
 const SendEmail = require('./Mailer.js');
 const emailer = new SendEmail();

 module.exports = class ResetPassword {
      constructor(database) {
         this.database = database;
         this.sendEmail = new SendEmail();
      }

      async generateToken(length) {
         const token = await crypto.randomBytes(length).toString("hex");
         return token;
      }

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
 }