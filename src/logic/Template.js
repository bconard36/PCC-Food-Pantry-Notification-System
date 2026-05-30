<<<<<<< HEAD
/**
 * @file Template.js
 * @overview Defines the Template class, representing an email message template.
 */

/**
 * Class representing an Email Template.
 */
module.exports = class Template {
    /**
     * @param {number|null} id - Template Primary Key
     * @param {string} name - Title identifier of the template
     * @param {string} subject - Email subject line
     * @param {string} content - HTML body content
     */
    constructor(id, name, subject, content) {
        this.id = id;
        this.name = name;
        this.subject = subject;
        this.content = content;
    }
=======
/**
 * @file Template.js
 * @overview Defines the Template class, representing an email message template.
 */

/**
 * Class representing an Email Template.
 */
module.exports = class Template {
    /**
     * @param {number|null} id - Template Primary Key
     * @param {string} name - Title identifier of the template
     * @param {string} subject - Email subject line
     * @param {string} content - HTML body content
     */
    constructor(id, name, subject, content) {
        this.id = id;
        this.name = name;
        this.subject = subject;
        this.content = content;
    }
>>>>>>> billy-c-sprint-2-sms
}