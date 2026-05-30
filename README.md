# Project Overview
Currently part of team building a Food Pantry Notification System for Portland Community College, which serves as our major's capstone project. The 3 stories associated with our project (Account Creation & Login, Sending of Notifications, and Review of Notification Logs) have been merged into one cohesive application and can be accessed here.

# Account Creation and Login Stories - SMS Functionality for Sprint 2
This is a collection of folders and files for Sprint 2 of our Food Pantry Notification System project, which adds SMS functionality to the account creation and login process,
allowing users to include their phone numbers for a more efficient method of communication

# Folder List 
- src: parent folder for all back-end code, such as Database and User classes as well as server configuration
    - database: parent folder for database logic 
        - Database.js: holds logic for the Database class and data specific methods, like adding a newUser to the database
    - logic: parent folder for server configuration and other back end logic
        - User.js: holds the User class constructor
        - server.js: contains server configuration, route logic and validations 
        - Mailer.js: builds the functionality to send the notifications over email 
        - Notification.js: holds the Notification class constructor
        - NotificationManager.js: builds the relationship between the database and notification page
    - utilities: parent folder for server-side validations 
        - validation.js: contains notification input validations

- frontEnd: parent folder for all front-end code, such as images, stylesheets, client-side scripts and HTML structure
    - public: houses all files to be served via express 
        - images: houses all relevant background and icon images for all HTML pages, as well as secondary image files
        - css: houses the stylesheets for the program 
            - base.css: base styles for all pages and shared elements
            - login.css: stylesheet specifically for index.ejs
            - create.css: stylesheet specifically for create-account.ejs
            - dashboard.css: stylesheet specifically for dashboard.ejs
            - notification.css: stylesheet specifically for send-notification.ejs
        - scripts: parent folder for all client-side scripts: clickHandler.js, validation.js, and toggle.js
            - clickHandler.js: holds click handler logic for specific elements (i.e. "Create Account" button)
            - toggle.js: holds the toggle logic for nav menus (navigation and user menus) and password visibility
            - validation.js: holds all client-side input validations for form data, including both login and create account pages. Implements real time password matching functionality
    - views: parent folder for all page views, all of which have been converted to EJS format
        - index.ejs: Login/Home Page 
        - create-account.ejs: Create Account page with form inputs
        - dashboard.ejs: A landing page after account creation 
        - send-notification.ejs: Built-in rich text editor for sending notifications
        - confirmation.ejs: Confirmation page that displays on successful sending of notification
    - template.html: A boilerplate file for new page generation. It does not pertain to the template story for this project.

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
    - Root folders are: 
        - Master (Team Branch)
        - billy-c-sprint-2-sms (Billy's personal branch)
- Open your terminal and ensure Node.js is installed 
    - run this command: node --version
    - If result shows a version number, then Node.js is installed
    - If Node.js is NOT installed, please follow this link: https://nodejs.org/en/download 
- Once verified/installed, ensure the ending folder path is correct in your terminal: 
    - Master 
    OR
    - billy-c-sprint-2-sms
- Ensure your .env file contains the required credentials and is stored in the root folder
- Install the necessary dependencies by running the following command in your terminal: 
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
- When an Admin logs in, their Nav menu will contain more links, including one to the send-notification.ejs page. From here, emails can be sent and when successful, the browser redirects to a confirmation.ejs page for about 10 seconds, displaying a success message, before redirecting back to the notification page. 

# Tools Used 
- VS Code 
- GitHub
- Quill.js - secure form validation and editing

This repository is actively maintained and continuously updated as new projects and coursework are completed.
- Express (for the server)
- Node.js
- NPM
- mssql (for Database connection and querying)
- bcrypt (for password hashing)
- nodemailer (for email functionality)
- CORS (for cross origin requests)

_This repository is actively maintained and continuously updated as project updates are implemented._
