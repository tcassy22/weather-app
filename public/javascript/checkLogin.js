window.addEventListener("load", check);
//function to check if user is logged in
function check(){
    let login_btn = document.getElementById("log_button");
    let logout_btn = document.getElementById("logout_button");
    let update_area = document.querySelector(".update_area");
    //check if session storage is not empty
    if (sessionStorage.getItem("Logged") != null ){
        let user_data = JSON.parse(sessionStorage.getItem("Logged"));
        login_btn.style.display = "none";
        logout_btn.style.display = "block";
        //display logged in username in button
        logout_btn.innerHTML = user_data[0].username ;
        update_area.style.display = "block";
    }

}

//function to clear session when user logs out
function logout(){
    sessionStorage.removeItem("Logged");
    alert("Logout successful");
    window.location.reload();

}