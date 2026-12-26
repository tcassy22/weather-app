//function that send city name to server to retrieve the weather details from database
function SearchCity() {
    let temp = document.querySelector(".temp-index");
    let humidity = document.querySelector(".humidity-index");
    let pressure = document.querySelector(".pressure-index");
    let wind = document.querySelector(".wind-index");

    //Set up XMLHttpRequest
    let xhttp = new XMLHttpRequest();

    let city = document.getElementById("search_query").value;
    let obj = { name: city };

    //Set up function that is called when reply received from server
    xhttp.onreadystatechange = function () {
        if (this.readyState == 4 && this.status == 200) {
            //display error message if not found
            if (xhttp.responseText == "err") {
                alert("City not found");
            }
            else {
                //display weather details retrived from database
                let city_data = JSON.parse(xhttp.responseText);
                temp.innerText = Math.round(city_data[0].temperature) + "°C";
                humidity.innerText = city_data[0].humidity + "%";
                pressure.innerText = city_data[0].pressure + " hPa";
                wind.innerText = city_data[0].wind_speed + "km/h";
            }
        }
    };

//Send city name to server
xhttp.open("POST", "/data", true);
xhttp.setRequestHeader("Content-type", "application/json");
xhttp.send(JSON.stringify(obj));
}
