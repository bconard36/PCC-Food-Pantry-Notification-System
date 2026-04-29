# Account Creation and Login Stories
This is a collection of folders and files for Story 1 of our Food Pantry Notification System project, which entails the account creation and login processes. Template.html and base.css files provide a boilerplate design for the other pages within the application.  

# Folder List 
- frontEnd: parent folder for all front-end code, such as images, stylesheets, front-end scripts and HTML structure
    - images: houses all relevant background and icon images for all HTML pages, as well as secondary image files
    - stylesheets: contains 3 CSS files: base.css (base styles for all pages and shared elements), login.css (stylesheet specifically for index.html), and create.css (stylesheet specifically for create-account.html)
    - scripts: parent folder for all client-side scripts: clickHandler.js, validation.js, and toggle.js
    - HTML Files for base page structure (template.html), the Login page (index.html) and the Create Account page (create-account.html). _The template.html file is a boilerplate file for new page generation. It does not pertain to the template story for this project._
- backEnd: parent folder for all server-side code 
    - passwordHasher.js: a password hashing algorithm that sends the hashed password through an express server to the browser. The route will be changed with database connections, the browser route is simply used for demonstration purposes. 
- .gitignore: A list of files intentionally ignored by Git  
- package.json: Defines the project dependencies and scripts necessary for program execution
- package-lock.json: Locks project dependency versions for consistent installations 

# How To Run 
- Open the 'billy-c-account-creation-login' folder in VS Code (or preferred code editor). 
- Open your terminal and ensure Node.js is installed 
    - If Node.js is NOT installed, please follow this link: https://nodejs.org/en/download 
- Once verified/installed, ensure the ending folder path is correct in your terminal: 
    - billy-c-account-creation-login
- Install the necessary dependencies by running the following command in your terminal: 
    - npm install 
- Navigate to the backEnd folder with this command:
    - cd backEnd
- Enter the following terminal command to run the program: 
    - node passwordHasher.js
- Open a browser of your choice and navigate to: 
    - http://localhost:3000

# When Running
- Once a browser window is opened with the above URL, the PCC Food Pantry Login Page will appear. 
- This application features client-side input validation, menu toggles, real-time password matching, and a hashed password served through an Express server to the browser on the create account form submission.

# Tools Used 
- VS Code
- GitHub
- Express 
- Node.js
- NPM

_This repository is actively maintained and continuously updated as project updates are implemented._
