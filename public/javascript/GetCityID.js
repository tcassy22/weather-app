//function that retrieves the city id based on the user location using geolocation
function CityID(city) {
    const success = (position) => {

        const apiKey = "ad2134a2e908f23af1217bbc87be3141"
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        // Construct the API URL using the latitude/longitude variables and the API key
        const api = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
        fetch(api).then(response => response.json()).then(data => {

            city.value = data.id;
        })
    }
    const error = () => {
        console.log("error")
    }
    // Call the getCurrentPosition method with the success and error callbacks
    navigator.geolocation.getCurrentPosition(success, error);
}

function register_ID() {
    let r_city = document.getElementById("city");
    CityID(r_city);
}

function update_ID() {
    let u_city = document.getElementById("up_location");
    CityID(u_city);
}

//function to update user location
function submitLocation() {
    let new_location = document.getElementById("up_location").value;
    let user_data = JSON.parse(sessionStorage.getItem("Logged"));
    let user_email = user_data[0].email;
    //Set up XMLHttpRequest
    let xhttp = new XMLHttpRequest();

    let new_obj = { msg: "update", new_id: new_location, email: user_email };

    //Set up function that is called when reply received from server
    xhttp.onreadystatechange = function () {
        if (this.readyState == 4 && this.status == 200) {
            //display successful updated message and clears session storage
            if (xhttp.responseText == "updated") {
                alert("Updated Successfully \nLogin to Continue");
                sessionStorage.removeItem("Logged");
                window.location.reload();

            }
            else {
                alert("Failed to relocate");
            }

        }

    };
    //Send city id to server
    xhttp.open("POST", "/users", true);
    xhttp.setRequestHeader("Content-type", "application/json");
    xhttp.send(JSON.stringify(new_obj));

}