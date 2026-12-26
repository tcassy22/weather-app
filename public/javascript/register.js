// Posts a new user to the server.
function newUser() {
    let username = document.getElementById("uname").value;
    let email = document.getElementById("user_email2").value;
    let city = document.getElementById("city").value;
    let password = document.getElementById("pwd2").value;

    let login_Form = document.getElementById("login_form");
    let register_Form = document.getElementById("register_form");
    let log_c = document.getElementById("log_color");
    let reg_c = document.getElementById("reg_color");

    //Set up XMLHttpRequest
    let xhttp = new XMLHttpRequest();

    let new_obj = { msg: "register", uname: username, email: email, city: city, pwd: password };

    //Set up function that is called when reply received from server
    xhttp.onreadystatechange = function () {
        if (this.readyState == 4 && this.status == 200) {
            //display successful message
            if (xhttp.responseText == "added") {
                alert("Registration successful");
                register_Form.style.left = "-350px";
                login_Form.style.left = "0px";
                log_c.style.color = "white";
                reg_c.style.color = "black";
                //clear register form
                document.getElementById("uname").value = "";
                document.getElementById("user_email2").value= "";
                document.getElementById("city").value= "";
                document.getElementById("pwd2").value= "";
            
            }
            else {
                console.log(xhttp.responseText);
                alert("Registration error");
            }

        }
        
    };

    //Send new user data to server
    xhttp.open("POST", "/users", true);
    xhttp.setRequestHeader("Content-type", "application/json");
    xhttp.send(JSON.stringify(new_obj));
}
