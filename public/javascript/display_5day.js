//function to display the five days forecast when the user searches for a city
function requestData() {
    let location_info = document.getElementById("location");
    let city = document.getElementById("search_query").value;
    apiKey = "ad2134a2e908f23af1217bbc87be3141"
    // Create the API URL using the provided city name API key, and units
    let api = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;
    fetch(api).then(response => response.json()).then(result => {
    
        location_info.innerText = result.city.name;
        //Getting Weather Icons
        for (i = 0; i < 5; i++) {
            document.getElementById("img" + (i + 1)).src = "http://openweathermap.org/img/wn/" +
                result.list[i+3].weather[0].icon + "@4x.png";
        }
        
    });
    

    //Getting and displaying the text for the upcoming five days of the week
    let current_day = new Date();
    let weekday = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",];

    //Function to get the correct integer for the index of the days array
    function CheckDay(day) {
        if (day + current_day.getDay() > 6) {
            return day + current_day.getDay() - 7;
        }
        else {
            return day + current_day.getDay();
        }
    }

    for (i = 0; i < 5; i++) {
        document.getElementById("day_name" + (i + 1)).innerHTML = weekday[CheckDay(i)];
    }
    
    
}
