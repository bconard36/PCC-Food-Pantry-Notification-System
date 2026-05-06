/**==================================================================================
 * Template.js
 * Overview: This file defines the Template class, which represents a message template.
 * It structures the template data before it is sent to the database or client.
 ===================================================================================*/

module.exports = class Template {
    constructor(id, name, subject, content) {
        this.id = id;
        this.name = name;
        this.subject = subject;
        this.content = content;
    }
}