//Import the express and body-parser modules
const express = require('express');
const bodyParser = require('body-parser');

//Load settings from the .env file if there is one
try {
    process.loadEnvFile();
} catch (err) {
    if (err.code !== 'ENOENT') throw err;
}

//The OpenWeatherMap API key is kept in .env so that it is never committed or sent to the browser
const apiKey = process.env.OPENWEATHER_API_KEY;
if (!apiKey) {
    console.error("OPENWEATHER_API_KEY is not set. Copy .env.example to .env and add your key.");
    process.exit(1);
}

//Create express app and configure it with body-parser
const app = express();
app.use(bodyParser.json());

//Set up express to serve static files from the directory called 'public'
app.use(express.static('public'));

//Start the app listening on port 8080
app.listen(8080);

app.post('/data', weatherInfo);

app.post('/users', RegisterLogin);//Adds a new user

//Weather requests from the browser, forwarded to OpenWeatherMap with the API key added
app.get('/api/weather', forwardTo('weather', ['q', 'lat', 'lon']));
app.get('/api/forecast', forwardTo('forecast', ['q']));
app.get('/api/nearby', forwardTo('find', ['lat', 'lon'], { cnt: '3' }));

console.log("Server is running on port 8080...");

// Returns a handler that passes only the allowed query parameters to an OpenWeatherMap endpoint
function forwardTo(endpoint, allowed, extra = {}) {
    return async (request, res) => {
        const params = new URLSearchParams({ ...extra, units: 'metric', appid: apiKey });
        for (const name of allowed) {
            if (typeof request.query[name] === 'string') {
                params.set(name, request.query[name]);
            }
        }
        try {
            const reply = await fetch(`https://api.openweathermap.org/data/2.5/${endpoint}?${params}`);
            res.status(reply.status).json(await reply.json());
        } catch (err) {
            console.log("Error contacting OpenWeatherMap: " + err.message);
            res.status(502).json({ message: "Weather service unavailable" });
        }
    };
}

// Handles POST requests to our web service (for weather details)
function weatherInfo(request, res) {
    let needsUpdate = false;
    let city = request.body;
    let currentTime = new Date();
    const timestamp = new Date(currentTime.getTime() + 240 * 60 * 1000).toISOString();;

    const mysql = require('mysql');
    // Create a connection pool 
    const connectionPool = mysql.createPool({
        connectionLimit: 1,
        host: "localhost",
        user: "root",
        password: "",
        database: "website",
        debug: false
    });

    //retrieves city name and searches in database
    let search_sql = `SELECT * FROM weather_data WHERE city_name = '${city.name}';`;
    // Execute query and output results
    connectionPool.query(search_sql, (err, result) => {
        if (err) {//Check for errors
            console.log("Error executing query" + JSON.stringify(err));
        }
        else {
            //add the weather details of the city if not existed in database
            if (result.length == 0) {
                // Create the API URL using the provided city name, API key, and units
                let api = 'https://api.openweathermap.org/data/2.5/weather?q=' + city.name + ' &appid=' + apiKey + '&units=metric';
                fetch(api).then(response => response.json()).then(info => {
                    //send error message if city not found
                    if (info.cod == '404') {
                        res.send("err");
                    }
                    else {
                        //add weather details in weather_data
                        let city_id = info.id;
                        let city_name = info.name;
                        let temperature = info.main.temp;
                        let pressure = info.main.pressure;
                        let humidity = info.main.humidity;
                        let wind_speed = info.wind.speed;


                        //Build query
                        let sql = "INSERT INTO weather_data (city_id,city_name ,temperature, humidity, wind_speed, pressure,timestamp) " +
                            `     VALUES (${city_id}, '${city_name}', ${Math.round(temperature)}, ${humidity}, ${wind_speed}, ${pressure}, '${timestamp}')`;

                        //Execute query and output results
                        connectionPool.query(sql, (err, result) => {
                            if (err) {//Check for errors
                                console.log("Error executing query: " + JSON.stringify(err));
                            }
                            else {
                                //sends data to client
                                res.send(JSON.stringify([{
                                    city_id: city_id, city_name: city_name,
                                    temperature: temperature, pressure: pressure, humidity: humidity, wind_speed: wind_speed
                                }]));
                            }
                        });
                        console.log("added");
                    }

                });

            }
            else {
                currentTime.setHours(0, 0, 0, 0);
                let retrieveTime = new Date(result[0].timestamp);
                retrieveTime.setHours(0, 0, 0, 0);
                //checks if weather details is outdated
                if (retrieveTime < currentTime) {
                    needsUpdate = true;
                }
                //calculates the time difference 
                else {
                    currentTime = new Date().getTime();
                    const targetTime = new Date(currentTime + 240 * 60 * 1000);

                    let SetTime = new Date(`'${result[0].timestamp}'`).getTime();
                    timeDiff = (targetTime - SetTime) / (1000 * 60);
                    console.log(timeDiff);

                }
                //updates weather details in database and sends to user
                if (needsUpdate == true) {
                    let api = 'https://api.openweathermap.org/data/2.5/weather?q=' + city.name + ' &appid=' + apiKey + '&units=metric';
                    fetch(api).then(response => response.json()).then(info => {

                        if (info.cod == '404') {
                            res.send("err");
                        }
                        else {
                            let temperature = info.main.temp;
                            let pressure = info.main.pressure;
                            let humidity = info.main.humidity;
                            let wind_speed = info.wind.speed;


                            //Build query to update weather details
                            let sql_update = `UPDATE weather_data SET temperature=${Math.round(temperature)}, humidity=${humidity}, 
                                wind_speed=${wind_speed}, pressure=${pressure},timestamp='${timestamp}' WHERE city_id = ${result[0].city_id} `;

                            //Execute query and output results
                            connectionPool.query(sql_update, (err, result) => {
                                if (err) {//Check for errors
                                    console.log("Error executing query: " + JSON.stringify(err));
                                    updated = true;
                                }
                                else {

                                    res.send(JSON.stringify([{
                                        city_name: city.name,
                                        temperature: temperature, pressure: pressure, humidity: humidity, wind_speed: wind_speed
                                    }]));

                                }
                            });
                            console.log("old");
                        }

                    });

                }
                //checks if the time difference is 30 minutes then updates weather details
                else if (timeDiff >= 300) {

                    let api = 'https://api.openweathermap.org/data/2.5/weather?q=' + city.name + ' &appid=' + apiKey + '&units=metric';
                    fetch(api).then(response => response.json()).then(info => {
                        if (info.cod == '404') {
                            res.send("err");
                        }
                        else {
                            let temperature = info.main.temp;
                            let pressure = info.main.pressure;
                            let humidity = info.main.humidity;
                            let wind_speed = info.wind.speed;


                            //Build query
                            let sql_update = `UPDATE weather_data SET temperature=${Math.round(temperature)}, humidity=${humidity}, 
                            wind_speed=${wind_speed}, pressure=${pressure},timestamp='${timestamp}' WHERE city_id = ${result[0].city_id} `;

                            //Execute query and output results
                            connectionPool.query(sql_update, (err, result) => {
                                if (err) {//Check for errors
                                    console.log("Error executing query: " + JSON.stringify(err));
                                    updated = true;
                                }
                                else {
                                    console.log(JSON.stringify(result));
                                    res.send(JSON.stringify([{
                                        city_name: city.name,
                                        temperature: temperature, pressure: pressure, humidity: humidity, wind_speed: wind_speed
                                    }]));

                                }
                            });
                            console.log("time");
                        }

                    });
                }
                //send weather details retrieved from database
                else {
                    //Split the path of the request into its components
                    let pathArray = request.url.split("/");

                    //Get the last part of the path
                    let pathEnd = pathArray[pathArray.length - 1];

                    //If path ends with 'data' send infomation
                    if (pathEnd === 'data') {
                        res.send(JSON.stringify(result));
                    }
                    console.log("db");
                }

            }
        }
    });
}


// Handles POST requests to our web service (for user details)
function RegisterLogin(request, response) {
    let currentTime = new Date();
    const timestamp = new Date(currentTime.getTime() + 240 * 60 * 1000).toISOString();;
    const mysql = require('mysql');
    const connectionPool = mysql.createPool({
        connectionLimit: 1,
        host: "localhost",
        user: "root",
        password: "",
        database: "website",
        debug: false
    });

    //retrieve the data sent to the server
    let User = request.body;

    //check if message is to register a new user
    if (User.msg == "register") {
        let id = parseInt(User.city);

        // -Will check first if weather details based on user location already exist in database
        // -Add the details and then save user data in user table, send successful message to client
        // -Updates weather details if already exist and then saves user data

        let search_sql = `SELECT * FROM weather_data WHERE city_id = ${id};`;
        // Execute query and output results
        connectionPool.query(search_sql, (err, result) => {
            if (err) {//Check for errors
                console.log("Error executing query" + JSON.stringify(err));
                response.send("err");
            }
            else {
                let api = `https://api.openweathermap.org/data/2.5/weather?id=${id}&appid=${apiKey}&units=metric`;
                fetch(api).then(response => response.json()).then(info => {

                    if (info.cod == '400') {
                        response.send("err");
                    }
                    else {
                        let temperature = info.main.temp;
                        if (result.length == 0) {

                            let sql_add = "INSERT INTO weather_data (city_id,city_name ,temperature, humidity, wind_speed, pressure,timestamp) " +
                                `     VALUES (${id}, '${info.name}', ${Math.round(temperature)}, ${info.main.humidity}, ${info.wind.speed}, ${info.main.pressure}, '${timestamp}')`;


                            connectionPool.query(sql_add, (err, result) => {
                                if (err) {
                                    console.log("Error executing query: " + JSON.stringify(err));
                                }
                                else {

                                    let sql = "INSERT INTO user (username, email ,city_id, password,lon,lat) " +
                                        `     VALUES ('${User.uname}', '${User.email}',${id},'${User.pwd}',${info.coord.lon},${info.coord.lat})`;


                                    connectionPool.query(sql, (err, result) => {
                                        if (err) {//Check for errors
                                            console.log("Error executing query: " + JSON.stringify(err));

                                        }
                                        else {

                                            response.send("added");
                                        }
                                    });
                                }
                            });

                        }
                        else {

                            //Build query
                            let sql_update = `UPDATE weather_data SET temperature=${Math.round(temperature)}, humidity=${info.main.humidity}, 
                            wind_speed=${info.wind.speed}, pressure=${info.main.pressure},timestamp='${timestamp}' WHERE city_id = ${id} `;


                            //Execute query and output results
                            connectionPool.query(sql_update, (err, result) => {
                                if (err) {//Check for errors
                                    console.log("Error executing query: " + JSON.stringify(err));
                                    updated = true;
                                }
                                else {

                                    //Build query
                                    let sql = "INSERT INTO user (username, email ,city_id, password,lon,lat) " +
                                        `     VALUES ('${User.uname}', '${User.email}',${id},'${User.pwd}',${info.coord.lon},${info.coord.lat})`;

                                    //Execute query and output results
                                    connectionPool.query(sql, (err, result) => {
                                        if (err) {//Check for errors
                                            console.log("Error executing query: " + JSON.stringify(err));

                                        }
                                        else {

                                            response.send("added");
                                        }
                                    });
                                }
                            });

                        }
                    }

                });
            }
        });
    }
    //check if message is login
    //retrieves user and weather details from database using the user's email
    else if (User.msg == "login") {
        let search_sql = `SELECT user.username,user.email,user.lat,user.lon,weather_data.city_name,weather_data.temperature,
        weather_data.humidity,weather_data.wind_speed,weather_data.pressure,user.password
        FROM user INNER JOIN weather_data on user.city_id = weather_data.city_id  WHERE email = '${User.email}';`;
        // Execute query and output results
        connectionPool.query(search_sql, (err, result) => {
        
            if (err) {//Check for errors
                console.log("Error executing query" + JSON.stringify(err));
                response.send("err");

            }
            //sends appropriate messages base on the query results
            else {
                if (result.length == 0) {
                    response.send("err");
                }
                else if (result[0].password != User.pwd) {
                    response.send("pwd_err");
                }
                else {

                    response.send(JSON.stringify(result));
                }

            }
        });

    }
    //check if message is update
    // -Will check first if weather details based on user new location is present in database
    // -Add the details and then send successful message to client
    // -Updates weather details if already send successful message to client

    else if (User.msg == "update") {
        let new_id = parseInt(User.new_id);
        let search_sql = `SELECT * FROM weather_data WHERE city_id = ${new_id};`;
        // Execute query and output results
        connectionPool.query(search_sql, (err, result) => {
            if (err) {//Check for errors
                console.log("Error executing query" + JSON.stringify(err));
                response.send("err");
            }
            else {
                let api = `https://api.openweathermap.org/data/2.5/weather?id=${new_id}&appid=${apiKey}&units=metric`;
                fetch(api).then(response => response.json()).then(info => {

                    if (info.cod == '400') {
                        response.send("err");
                    }
                    else {
                        let temperature = info.main.temp;
                        if (result.length == 0) {
                            //Build query
                            let sql_add = "INSERT INTO weather_data (city_id,city_name ,temperature, humidity, wind_speed, pressure,timestamp) " +
                                `     VALUES (${new_id}, '${info.name}', ${Math.round(temperature)}, ${info.main.humidity}, ${info.wind.speed}, ${info.main.pressure}, '${timestamp}')`;


                            connectionPool.query(sql_add, (err, result) => {
                                if (err) {
                                    console.log("Error executing query: " + JSON.stringify(err));
                                }
                                else {

                                    let sql = `Update user SET city_id=${new_id}, lon=${info.coord.lon},lat=${info.coord.lat} WHERE email = '${User.email}' `;


                                    connectionPool.query(sql, (err, result) => {
                                        if (err) {
                                            console.log("Error executing query: " + JSON.stringify(err));

                                        }
                                        else {

                                            response.send("updated");
                                        }
                                    });
                                }
                            });
                        }
                        else {

                            //Build query
                            let sql_update = `UPDATE weather_data SET temperature=${Math.round(temperature)}, humidity=${info.main.humidity}, 
                            wind_speed=${info.wind.speed}, pressure=${info.main.pressure},timestamp='${timestamp}' WHERE city_id = ${new_id} `;


                            //Execute query and output results
                            connectionPool.query(sql_update, (err, result) => {
                                if (err) {//Check for errors
                                    console.log("Error executing query: " + JSON.stringify(err));
                                    updated = true;
                                }
                                else {

                                    let sql = `Update user SET city_id=${new_id}, lon=${info.coord.lon},lat=${info.coord.lat} WHERE email = '${User.email}' `;


                                    connectionPool.query(sql, (err, result) => {
                                        if (err) {
                                            console.log("Error executing query: " + JSON.stringify(err));

                                        }
                                        else {

                                            response.send("updated");
                                        }
                                    });
                                }
                            });

                        }
                    }

                });
            }
        });
    }
}

