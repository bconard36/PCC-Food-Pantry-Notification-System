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
 const bcrypt = require("bcrypt");
 const saltRounds = 10;
 const { validatePassword } = require("../utilities/passwordValidation.js");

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