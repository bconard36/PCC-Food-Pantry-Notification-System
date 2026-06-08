/*
Author: Nelson Jeffers
Date: 5/8/2026
Overview: This Javascript file builds the functionality to send the notifications via email.
*/

const nodemailer = require('nodemailer');
const sanitizeHtml = require('sanitize-html');

/**
 * Sends the notification out via email
 */
module.exports = class SendEmail {
    /**
     * Connects to the temporary use email that sends the messages.
     */
    constructor() {
        this.transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
    }

    /**
     * Writes and sends the email
     * @param {string[]} recipients Email addresses
     * @param {string} subject Email subject
     * @param {string} message Email body
     * @returns {Promise<object>}
     */
    async sendBulkNotification(recipients, subject, message) {

        const cleanHtml = sanitizeHtml(message, {
            allowedTags: sanitizeHtml.defaults.allowedTags.concat([ 'span' ]),
            allowedAttributes: {
                '*': ['style'],
                a: ['href', 'name', 'target']
            },
            allowedStyles: {
                '*': {
                    color: [/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, /^rgb/],
                    'text-align': [/^.*$/]
                }
            }
        });

        const htmlTemplate = `
        <div style="max-width:600px;margin:auto;padding:20px;">
            <h2 style="color:#0080AA;">PCC Food Pantry</h2>
            <div>${cleanHtml}</div>
        </div>
        `;

        const mailInfo = {
            from: process.env.EMAIL_USER,
            bcc: recipients,
            subject: subject,
            html: htmlTemplate
        };

        return await this.transporter.sendMail(mailInfo);
    }

    /**
     * Sends a reset token via email to a user in the form of an HTML string 
     * Uses the built-in URL class to prevent malformed URLs
     * @param {String} email - user email address 
     * @param {String} token - secure password reset token 
     * @returns {Promise} - A promise that resolves to a reset link being emailed to the validated user. 
     */
    async sendPasswordReset(email, token) {
        const url = new URL('http://localhost:3000/reset-password');
        
        // Append the token to the url search parameters
        url.searchParams.append("token", token);

        // Stringify URL
        const resetLink = url.toString();
        // const resetLink = `http://localhost:3000/reset-password?token=${token}`;

        const htmlTemplate = `
        <div style="max-width:600px;margin:auto;padding:20px;">
            <h2 style="color:#0080AA;">PCC Food Pantry - Password Reset</h2>
            <p>Click the link below to reset your password. This link will expire in 15 minutes.</p>
            <a href="${resetLink}">Reset Password</a>
            <p class="no-request">If you did not request a password reset, please contact the <a href="https://www.pcc.edu/technology/about/office-of-the-avp/">Office of the AVP</a></p>
        </div>
        `;

        const resetMailInfo = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: "PCC Food Pantry - Password Reset",
            html: htmlTemplate
        };

        return await this.transporter.sendMail(resetMailInfo);
    }

    /**
     * Sends a password reset confirmation email to the user after successful password reset
     * @param {String} email - user's email address 
     * @returns {Promise} - A promise that resolves to a confirmation email being sent to the user 
     * after successfully updating their password.
     */
    async sendResetConfirmation(email) {
        const htmlTemplate = `
        <div style="max-width:600px;margin:auto;padding:20px;">
            <h2 style="color:#0080AA;">PCC Food Pantry - Confirmation of Password Reset</h2>
            <p>Your PCC Food Pantry Account password has been reset. If you did not authorize or request a password reset,
                please contact the <a href="https://www.pcc.edu/technology/about/office-of-the-avp/">Office of the AVP</a> immediately.</p>
        </div>
        `;

        const confirmationEmailInfo = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: "PCC Food Pantry - Password Reset Confirmation",
            html: htmlTemplate
        };

        return await this.transporter.sendMail(confirmationEmailInfo);
    }
}