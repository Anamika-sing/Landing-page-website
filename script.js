// Smooth animation for buttons
document.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", e => {
        if (link.getAttribute("href") === "#") {
            e.preventDefault();
        }
    });
});

console.log("Nextora Landing Page Loaded Successfully!");






document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", function (e) {
            e.preventDefault();
            alert("Login Successful!");
            window.location.href = "index.html";
        });
    }

    const signupForm = document.getElementById("signupForm");

    if (signupForm) {
        signupForm.addEventListener("submit", function (e) {
            e.preventDefault();
            alert("Account Created Successfully!");
            window.location.href = "login.html";
        });
    }

});



// Contact Form
const contactForm = document.getElementById("contactForm");

if(contactForm){

contactForm.addEventListener("submit",(e)=>{

e.preventDefault();

alert("Message Sent Successfully!");

contactForm.reset();

});

}