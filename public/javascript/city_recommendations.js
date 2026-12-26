//function called when page loads
window.addEventListener("load", displayRecommendations);
//function to display nearby cities  based on user location
function displayRecommendations() {

    if (sessionStorage.getItem("Logged") != null) {
        //retrieve user details from session storage
        let user_data = JSON.parse(sessionStorage.getItem("Logged"));

        let lat = user_data[0].lat;
        let lon = user_data[0].lon;
        // Initialize an empty string to hold the generated HTML
        let htmlStr = "";

        // Create the API URL using the provided latitude and longitude
        const api = `/api/nearby?lat=${lat}&lon=${lon}`;
        fetch(api).then(response => response.json()).then(data => {
            // Loop through the first two items in the list of weather data
            for (i = 1; i < 3; i++) {
                htmlStr += '<div class="r_card">';
                htmlStr += `<h5>${data.list[i].name}</h5>`;
                htmlStr += '<div class="card_i">';
                htmlStr += '<img id="weather_icon" src="http://openweathermap.org/img/wn/' + data.list[i].weather[0].icon + '@4x.png"' + "/>";
                htmlStr += '<div class="info">';
                htmlStr += `<p>Temperature: ${Math.round(data.list[i].main.temp)}°C</p>`;
                htmlStr += `<p>Wind: ${data.list[i].wind.speed}km/h</p>`;
                htmlStr += `<p>Humidity:${data.list[i].main.humidity}%</p>`;
                htmlStr += `<p>Pressure: ${data.list[i].main.pressure} hPa</p>`;
                htmlStr += "</div>";
                htmlStr += "</div>";
                htmlStr += "</div>";

            }
            htmlStr += "</div>";
            document.getElementById("weather_r").innerHTML = htmlStr;

        })
    }

}

