window.addEventListener("load", DisplayLocation);

//Function to get the correct integer for the index of the days array
function CheckDay(day,current_day) {
    if (day + current_day.getDay() > 6) {
        return day + current_day.getDay() - 7;
    }
    else {
        return day + current_day.getDay();
    }
}

//function use to display weather details about a location 
function DisplayLocation() {
    const apiKey = "ad2134a2e908f23af1217bbc87be3141";
    let location_info = document.getElementById("location");
    let temp = document.querySelector(".temp-index");
    let humidity = document.querySelector(".humidity-index");
    let pressure = document.querySelector(".pressure-index");
    let wind = document.querySelector(".wind-index");

    //check if session is empty and display default weather details of Port louis when page first loads
    if (sessionStorage.getItem("Logged") == null) {
        const api1 = `https://api.openweathermap.org/data/2.5/weather?q=port-louis&appid=${apiKey}&units=metric`;
        fetch(api1).then(response => response.json()).then(data => {
            temp.innerText = Math.round(data.main.temp) + "°C";
            humidity.innerText = data.main.humidity + "%";
            pressure.innerText = data.main.pressure + " hPa";
            wind.innerText = data.wind.speed + "km/h";
            location_info.innerText = data.name;

        })

        const api2 = `https://api.openweathermap.org/data/2.5/forecast?q=port-louis&appid=${apiKey}&units=metric`;
        fetch(api2).then(response => response.json()).then(result => {

            //Getting Weather Icons
            for (i = 0; i < 5; i++) {
                document.getElementById("img" + (i + 1)).src = "http://openweathermap.org/img/wn/" +
                    result.list[i + 3].weather[0].icon + "@4x.png";

            }
        });
        //Getting and displaying the text for the upcoming five days of the week
        let current_day = new Date();
        let weekday = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",];
        
        

        for (i = 0; i < 5; i++) {
            document.getElementById("day_name" + (i + 1)).innerHTML = weekday[CheckDay(i,current_day)];
        }
    }
    else {
        //retrieves user data from session storage and display weather details based on user location (set when registered)
        let user_data = JSON.parse(sessionStorage.getItem("Logged"));
        
        location_info.innerText = user_data[0].city_name;
        temp.innerText = user_data[0].temperature + "°C";
        humidity.innerText = user_data[0].humidity + "%";
        pressure.innerText = user_data[0].pressure + " hPa";
        wind.innerText = user_data[0].wind_speed + "km/h";

        
        const api2 = `https://api.openweathermap.org/data/2.5/forecast?q=${user_data[0].city_name}&appid=${apiKey}&units=metric`;
        fetch(api2).then(response => response.json()).then(result => {

            //Getting Weather Icons
            for (i = 0; i < 5; i++) {
                document.getElementById("img" + (i + 1)).src = "http://openweathermap.org/img/wn/" +
                    result.list[i + 3].weather[0].icon + "@4x.png";

            }
        });
        //Getting and displaying the text for the upcoming five days of the week
        let current_day = new Date();
        let weekday = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",];

   
        for (i = 0; i < 5; i++) {
            document.getElementById("day_name" + (i + 1)).innerHTML = weekday[CheckDay(i,current_day)];
        }
    }

}

