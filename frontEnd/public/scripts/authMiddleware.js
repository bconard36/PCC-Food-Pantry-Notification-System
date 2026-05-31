// class User {
//   constructor(userParam) {
//     // Initialize properties as null so the class structure is predictable
//     this.user = userParam || null;
//     this.userWelcome = null;
//     this.userNav = null;
//     this.dashStudentNav = null;
//     this.dashAdminMenu = null;
//     this.dashboardTitle = null; // Fixed casing match
//     this.notifWindow = null;
//   }

//   getUserAndAuthorize() {
//     // Fallback to window global if no user was passed to constructor
//     this.user = this.user || window.currentUser;
    
//     // Cache your DOM elements safely
//     this.userWelcome = document.getElementById("user-welcome");
//     this.userNav = document.getElementById("user-menu");
//     this.dashStudentNav = document.getElementById("student-nav");
//     this.dashAdminMenu = document.getElementById("admin-nav");

//     if (this.user == null) {
//       alert("Access Denied");
//       window.location.href = "index.html";
//     }
//   }

//   logOutUser() {
//     // Re-fetch or confirm DOM element states exist before modifying
//     this.dashboardTitle = document.querySelector(".dashboard-title"); // Fixed typo
//     this.notifWindow = document.querySelector(".notifications-container");

//     // Safely hide elements if they exist in the DOM
//     if (this.dashboardTitle) this.dashboardTitle.setAttribute("hidden", "true");
//     if (this.notifWindow) this.notifWindow.setAttribute("hidden", "true");
//     if (this.userNav) this.userNav.setAttribute("hidden", "true");
//     if (this.dashStudentNav) this.dashStudentNav.setAttribute("hidden", "true");
//     if (this.dashAdminMenu) this.dashAdminMenu.setAttribute("hidden", "true");

//     // UI Feedback for signout
//     if (this.userWelcome) {
//       this.userWelcome.textContent = "Signing you out...";
//       this.userWelcome.style.color = "#0080AA";
//       this.userWelcome.style.fontWeight = "400";
//       this.userWelcome.removeAttribute("hidden");
//     }

//     // Clear session state if applicable, then redirect
//     setTimeout(() => {
//       window.location.href = "/";
//     }, 1000);
//   }

//  displayUserData() {
//   // 1. Handle the dashboard welcome message specifically
//   if (window.location.pathname.includes("dashboard")) {
//     if (this.userWelcome && this.user) {
//       this.userWelcome.textContent = `Welcome, ${this.user.firstName}!`;
//       this.userWelcome.style.color = "#0080AA";
//       this.userWelcome.style.fontWeight = "400";
//       this.userWelcome.removeAttribute("hidden");
//     }
//   }

//   // 2. Handle role navigation hiding everywhere (outside the pathname check)
//   if (this.user) {
//     const role = this.user.role?.toLowerCase(); 

//     if (role === "admin") {
//       document.body.dataset.role = "admin";
//       if (this.dashStudentNav) this.dashStudentNav.setAttribute("hidden", "true");
//       if (this.dashAdminMenu) this.dashAdminMenu.removeAttribute("hidden"); // Ensure Admin menu displays
//     } else {
//       document.body.dataset.role = "subscriber";
//       if (this.dashAdminMenu) this.dashAdminMenu.setAttribute("hidden", "true");
//       if (this.dashStudentNav) this.dashStudentNav.removeAttribute("hidden"); // Ensure Student menu displays
//     }
//   }
// }

// }


// export default User;