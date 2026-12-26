let login_Form = document.getElementById("login_form");
let register_Form = document.getElementById("register_form");
let log_c = document.getElementById("log_color");
let reg_c = document.getElementById("reg_color");

// Function to switch to the login form
function switch_login() {
    register_Form.style.left = "-350px";
    login_Form.style.left = "0px";
    log_c.style.color = "white";
    reg_c.style.color = "black";
    
}
// Function to switch to the registration form
function switch_register() {
    login_Form.style.left = "350px";
    register_Form.style.left = "0px";
    reg_c.style.color = "white";
    log_c.style.color = "black";
    
}
