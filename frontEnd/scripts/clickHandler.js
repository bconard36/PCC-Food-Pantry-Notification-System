// Add event listener for Sign Up Button on Log In Page
document.addEventListener('click', (event) => {
    const signUpButton = document.getElementById('new-sign-up-btn');
    if (signUpButton && event.target === signUpButton) {
        // Redirect to the sign-up page
        window.location.href = 'create-account.html'; 
    };
});