# Project Overview
Currently part of team building a Food Pantry Notification System for Portland Community College, which serves as our major's capstone project. There are 3 stories associated with our project (Account Creation & Login, Sending of Notifications, and Review of Notification Logs) which will eventually be merged into one cohesive application.

# Account Creation and Login Stories
This is a collection of folders and files for Story 1 of our Food Pantry Notification System project, which entails the account creation and login processes. Template.html and base.css files provide a boilerplate design for the other pages within the application.  

# Folder List 
- backEnd: parent folder for all back-end code, such as Database and User classes as well as server configuration
    - Database.js: holds logic for the Database class and data specific methods, like adding a newUser to the database
    - User.js: holds the User class constructor
    - server.js: contains server configuration, route logic and validations 

- frontEnd: parent folder for all front-end code, such as images, stylesheets, client-side scripts and HTML structure
    - images: houses all relevant background and icon images for all HTML pages, as well as secondary image files
    - stylesheets: houses the stylesheets for the program 
        - base.css: base styles for all pages and shared elements
        - login.css: stylesheet specifically for index.html
        - create.css: stylesheet specifically for create-account.html
        - dashboard.css: stylesheet specifically for dashboard.html
    - scripts: parent folder for all client-side scripts: clickHandler.js, validation.js, and toggle.js
        - clickHandler.js: holds click handler logic for specific elements (i.e. "Create Account" button)
        - toggle.js: holds the toggle logic for nav menus (navigation and user menus) and password visibility
        - validation.js: holds all client-side input validations for form data, including both login and create account pages. Implements real time password matching functionality
    - template.html: A boilerplate file for new page generation. It does not pertain to the template story for this project.
    - index.html: Login/Home Page 
    - create-account.html - Create Account page with form inputs
    - dashboard.html - A landing page after account creation 

- .env.example: template file for managing database environment variables through a .env file. Variable names are: 
    - DB_SERVER
    - DB_NAME
    - DB_USER
    - DB_PASSWORD
- .gitignore: A list of files intentionally ignored by Git 
- package.json: Defines the project dependencies and scripts necessary for program execution
- package-lock.json: Locks project dependency versions for consistent installations 

# How To Run 
- Open the 'billy-c-account-creation-login' root folder in VS Code (or preferred code editor) 
- Open your terminal and ensure Node.js is installed 
    - run this command: node --version
    - If result shows a version number, then Node.js is installed
    - If Node.js is NOT installed, please follow this link: https://nodejs.org/en/download 
- Once verified/installed, ensure the ending folder path is correct in your terminal: 
    - billy-c-account-creation-login
- Ensure your .env file contains the required database credentials and is stored in the root folder
- Install the necessary dependencies by running the following command in your terminal: 
    - npm install 
- Navigate to the backEnd folder with this command:
    - cd backEnd
- Enter either of the following terminal commands to run the program: 
    - node server.js (or nodemon server.js)
- Open a browser of your choice and navigate to: 
    - http://localhost:3000

# When Running
- Once a browser window is opened with the above URL, the PCC Food Pantry Login Page will appear. 
- This application features client-side input validation, menu toggles, real-time password matching, and a static page served through an Express server to the browser successful login.
- Select the "Sign Up" button to create an account. User data may be input and inserted into the specified Database by filling out the required fields and clicking "Create Account". If successful, a mobile browser will display a success message and redirect to the login screen (index.html) after a short delay. A desktop browser will display a success message. If unsuccessful, an error will appear in the browser. 
- Once redirected to index.html, enter the email or username and password for the newly created account. If the login is successful, dashboard.html will load in the browser with a welcome message displaying the name of the logged in user. If not, an error message will appear. 
- Once logged into the dashboard, click on the User icon in the top right corner of the screen. 
- When the "Sign Out" button is clicked, a sign out message will be displayed on the screen and the browser will then redirect to the Sign In screen (index.html) after a short delay. 

# Tools Used 
- VS Code 
- GitHub
- Express (for the server)
- Node.js
- NPM
- mssql (for Database connection and querying)
- bcrypt (for password hashing)

_This repository is actively maintained and continuously updated as project updates are implemented._
