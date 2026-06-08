# Project Overview
Currently part of team building a Food Pantry Notification System for Portland Community College, which serves as our major's capstone project. The 3 stories associated with our project (Account Creation & Login, Sending of Notifications, and Review of Notification Logs) have been merged into one cohesive application and can be accessed here.

# Account Creation and Login Stories - Password Reset Functionality for Sprint 2
This is a collection of folders and files for Sprint 2 of our Food Pantry Notification System project, which adds password reset functionality,
allowing users to enter their email to receive a password reset link. The encrypted token is stored and saved within the link sent, given the email address 
provided was valid and verified. 

# Folder List 
- frontEnd: parent folder for all front-end code, such as images, stylesheets, client-side scripts and HTML structure
    - public: houses all files to be served via express 
        - images: houses all relevant background and icon images for all HTML pages, as well as secondary image files
        - css: houses the stylesheets for the program 
            - author-templates.css: styles for template authoring tool
            - base.css: base styles for all pages and shared elements
            - create.css: stylesheet specifically for create-account.ejs
            - dashboard.css: stylesheet specifically for dashboard.ejs
            - image-editor.css: Quill image overlay style rules 
            - login.css: stylesheet specifically for index.ejs
            - manage-lists.css: stylesheet specifically for manage-lists.ejs
            - notification.css: stylesheet specifically for send-notification.ejs
            - reset-password.css: stylesheet specifically for reset-password.ejs and reset-confirm.ejs
            - review.css: stylesheet specifically for notifications-review.ejs
        - scripts: parent folder for all client-side scripts: clickHandler.js, validation.js, and toggle.js
            - data: parent folder for mock data JSON files (holds 3 JSON files)
            - accountValidation.js: holds all client-side input validations for form data, including both login and create account pages.
            - author-template.js: holds template authoring logic 
            - clickHandler.js: holds click handler logic for specific elements (i.e. "Create Account" button)
            - dashboard.js: holds logic to dynamically render the dashboard, and sign out functionality 
            - editModal.js: holds logic for notification/template modal editing 
            - imageEditor.js: image editing logic for Quill.js
            - loginNav.js: holds logic for login page navigation and menu toggles
            - manage-lists.js: holds logic for thte subscriber lists page 
            - preferences.js: logic for updating account preferences 
            - quill.js: creates a rich text editor 
            - tableLoader.js: hoisted pure functions for data parsing and formatting
            - templates.js: holds logic for templates page 
            - toggle.js: holds the toggle logic for nav menus (navigation and user menus) and password visibility
            - validation.js: _repeat file for accountValidation.js. Can be removed_
        - template.html: A boilerplate file for new page generation. It does not pertain to the template story for this project.
    - views: parent folder for all page views, all of which have been converted to EJS format
        - confirmation.ejs: Confirmation page that displays on successful sending of notification
        - create-account.ejs: Create Account page with form inputs
        - create-templates.ejs: Create and save notification templates
        - dashboard.ejs: A landing page after account creation 
        - index.ejs: Login/Home Page 
        - manage-lists.ejs: Creates new subscriber list categories
        - notificaitons-review.ejs: Notification Log 
        - reset-confirm.ejs: Password reset confirmation
        - reset-password.ejs: Password reset input and confirmation      
        - send-notification.ejs: Built-in rich text editor for sending notifications

- src: parent folder for all back-end code, such as Database and User classes as well as server configuration
    - database: parent folder for database logic 
        - Database.js: holds logic for the Database class and data specific methods, like adding a newUser to the database
    - logic: parent folder for server configuration and other back end logic
        - Mailer.js: builds the functionality to send the notifications over email 
        - Notification.js: holds the Notification class constructor
        - NotificationController.js: handles the business logic for notification and template routes
        - NotificationManager.js: builds the relationship between the database and notification page
        - resetPassword.js: holds the ResetPassword class and methods for validating and resetting passwords
        - server.js: contains server configuration, route logic and validations  
        - Template.js: defines the Template class, representing an email message template
        - User.js: holds the User class constructor
        - UserController.js: handles business logic for user registration and login
    - tests: parent folder for unit tests
        - emailValidation.test.js: Jest unit tests for the validateEmail function
        - passwordValidation.test.js: contains Jest unit tests for the validatePassword function
        - validation.test.js: unit tests for notification sending functions 
    - utilities: parent folder for server-side validations 
        - emailValidation.js: contains logic for server-side email validation
        - passwordValidation.js: contains logic for server-side password validation
        - validation.js: contains notification input validations

- .env: project-specific environment variables
- .env.example: template file for managing database and server environment variables through a .env file. Variable names are: 
    - DB_SERVER
    - DB_NAME
    - DB_USER
    - DB_PASSWORD
    - PORT
    - EMAIL_USER
    - EMAIL_PASS
    - SESSION_SECRET
- .gitignore: A list of files intentionally ignored by Git 
- package.json: Defines the project dependencies and scripts necessary for program execution
- package-lock.json: Locks project dependency versions for consistent installations 

# How To Run 
- Open the root folder in VS Code (or preferred code editor) 
    - billy-c-sprint-2-password-reset (Billy's personal branch)
- Open your terminal and ensure Node.js is installed 
    - run this command: node --version
    - If result shows a version number, then Node.js is installed
    - If Node.js is NOT installed, please follow this link: https://nodejs.org/en/download 
- Once verified/installed, ensure the ending folder path is correct in your terminal: 
    - billy-c-sprint-2-password-reset
- Ensure your .env file contains the required credentials and is stored in the root folder
- Install the necessary dependencies in the root folder by running the following command in your terminal: 
    - npm install 
- Navigate to the logic folder with this command:
    - cd src/logic
- Enter either of the following terminal commands to run the program: 
    - node server.js (or nodemon server.js)
- Open a browser of your choice and navigate to: 
    - http://localhost:3000

# When Running
- Once a browser window is opened with the above URL, the PCC Food Pantry Login Page will appear. 
- This application features client-side input validation, menu toggles, real-time password matching, and a dynamic page served through an Express server to the browser after successful login.
- Select the "Sign Up" button to create an account. User data may be input and inserted into the specified Database by filling out the required fields and clicking "Create Account". If successful, a mobile browser will display a success message and redirect to the login screen (index.ejs) after a short delay. A desktop browser will display a success message. If unsuccessful, an error will appear in the browser. 
- Once redirected to index.ejs, enter the email or username and password for the newly created account. If the login is successful, dashboard.ejs will load in the browser with a welcome message displaying the name of the logged in user. If not, an error message will appear. 
- Once logged into the dashboard, click on the User icon in the top right corner of the screen. 
- When the "Sign Out" button is clicked, a sign out message will be displayed on the screen and the browser will then redirect to the Sign In screen (index.ejs) after a short delay. 
- Select the "Forgot Password" link on the home page and enter your email address used for the new account.
- Open a new tab in your browser and navigate to your email inbox.
- Find the Password Reset email and click the link to navigate to the Password Reset screen. 
- Reset your password using the same requirements as listed during Create Account. 
- Once reset, navigate back to: http://localhost:3000
- Login with your new password. 
- Once logged into the dashboard, click on the User icon in the top right corner of the screen. 
- Sign Out 
- When an Admin logs in, their Nav menu will contain more links, including one to the send-notification.ejs page. From here, emails can be sent and when successful, the browser redirects to a confirmation.ejs page for about 10 seconds, displaying a success message, before redirecting back to the notification page. 

# Tools Used 
- VS Code 
- GitHub
- Quill.js - secure form validation and editing
- Express (for the server)
- Express-Session (for session management and role-based access)
- Node.js
- NPM
- mssql (for Database connection and querying)
- bcrypt (for password hashing)
- crypto (for token generation and hashing)
- nodemailer (for email functionality)
- CORS (for cross origin requests)
- Jest (for unit testing)

_This repository is actively maintained and continuously updated as project updates are implemented._
