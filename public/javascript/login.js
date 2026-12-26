function signin() {
    let email = document.getElementById("user_email1").value;
    let password = document.getElementById("pwd1").value;
    let error_msg = document.getElementById("error_msg");

    //Set up XMLHttpRequest
    let xhttp = new XMLHttpRequest();

    let new_obj = { msg: "login", email: email, pwd: password };

    //Set up function that is called when reply received from server
    xhttp.onreadystatechange = function () {
        if (this.readyState == 4 && this.status == 200) {
            //if email does not exist in database
            if (xhttp.responseText == "err") {
                error_msg.style.display = "block";
                error_msg.innerHTML = "Account does not exist";
            }
            //if password does not match corresponding email
            else if (xhttp.responseText == "pwd_err") {
                error_msg.style.display = "block";
                error_msg.innerHTML = "Wrong password";
            }
            //saves user data in session storage if successful
            else {
                let user_data = JSON.parse(xhttp.responseText);
                alert("Login successful");

                document.querySelector(".popup").classList.remove("active");
                document.getElementById("user_email1").value = "";
                document.getElementById("pwd1").value = "";

                sessionStorage.setItem("Logged", JSON.stringify(user_data));

                window.location.reload();

            }

        }

    };

    //Send user data for login to server 
    xhttp.open("POST", "/users", true);
    xhttp.setRequestHeader("Content-type", "application/json");
    xhttp.send(JSON.stringify(new_obj));
}

