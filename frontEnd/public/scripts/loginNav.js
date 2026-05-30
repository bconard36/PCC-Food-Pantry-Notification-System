const nav = document.querySelector(".nav-toggle");
const studentNavMenu = document.querySelector(".nav-menu");
const userIcon = document.querySelector(".user-icon");
const userMenu = document.querySelector(".user-menu");

const clearMenus = () => {
    studentNavMenu.setAttribute("hidden", "true");
    userMenu.setAttribute("hidden", "true");
}

nav.addEventListener("click", () => {
    const isHidden = studentNavMenu.hasAttribute("hidden");
    clearMenus();
    if (isHidden) {
        studentNavMenu.toggleAttribute("hidden");
        nav.setAttribute("aria-expanded", !isHidden);
    }
});

userIcon.addEventListener("click", () => {
    const isHidden = userMenu.hasAttribute("hidden");
    clearMenus();
    if (isHidden) {
        userMenu.toggleAttribute("hidden");
        userIcon.setAttribute("aria-expanded", !isHidden);
    }
});

window.addEventListener("click", (event) => {
    if (!nav.contains(event.target) 
        && !userIcon.contains(event.target) 
        && !studentNavMenu.contains(event.target) 
        && !userMenu.contains(event.target)) {
            clearMenus();
        }
});



