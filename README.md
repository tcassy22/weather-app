# Weather App

A web app for checking current weather and the upcoming forecast for any city. It uses Node.js, Express and MySQL, with weather data from [OpenWeatherMap](https://openweathermap.org/).

## Features

- Search for a city to see its temperature, humidity, pressure and wind speed
- Forecast icons for the selected city
- Port Louis, Mauritius shown by default when nobody is logged in
- Registration and login, so your own location loads automatically
- Location detection using the browser's geolocation
- Weather for two nearby places when logged in
- Option to change your saved location
- Searched weather saved in MySQL and reused for the rest of the day, to reduce API calls

## Built with

- Node.js and Express
- MySQL
- JavaScript, HTML and CSS, with no front-end framework
- OpenWeatherMap API
- Ionicons and Unicons for icons, loaded from a CDN

## Running it locally

### Requirements

- [Node.js](https://nodejs.org/) 20.12 or later
- MariaDB or MySQL 5.7. [XAMPP](https://www.apachefriends.org/) includes MariaDB and matches the app's default settings. MySQL 8 and later use a default login method that the `mysql` package doesn't support.
- A free [OpenWeatherMap API key](https://home.openweathermap.org/users/sign_up)

### 1. Get the code and install packages

```bash
git clone https://github.com/tcassy22/weather-app.git
cd weather-app
npm install
```

### 2. Create the database

Run this in your database client, such as phpMyAdmin:

```sql
CREATE DATABASE website;
USE website;

CREATE TABLE weather_data (
    city_id     INT PRIMARY KEY,
    city_name   VARCHAR(100) NOT NULL,
    temperature INT,
    humidity    INT,
    wind_speed  DECIMAL(6,2),
    pressure    INT,
    timestamp   VARCHAR(30)
);

CREATE TABLE user (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL,
    email    VARCHAR(255) NOT NULL UNIQUE,
    city_id  INT NOT NULL,
    password VARCHAR(255) NOT NULL,
    lon      DECIMAL(9,4),
    lat      DECIMAL(9,4),
    FOREIGN KEY (city_id) REFERENCES weather_data(city_id)
);
```

The app connects to `localhost` as `root` with an empty password. If yours is different, change the connection settings in `server.js`. They appear twice, in `weatherInfo` and `RegisterLogin`.

### 3. Add your API key

Copy the example settings file:

```bash
cp .env.example .env
```

Then open `.env` and replace the placeholder with your own key. Git ignores this file, so your key stays on your computer.

New keys can take a while to become active.

### 4. Start the app

```bash
npm start
```

Then open <http://localhost:8080>.

When registering, use the location button to fill in your City ID, and allow location access when the browser asks. You can also type an OpenWeatherMap city ID yourself.

## API

| Method | Path | Parameters | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/weather` | `q`, or `lat` and `lon` | Get current weather from OpenWeatherMap |
| `GET` | `/api/forecast` | `q` | Get the forecast for a city |
| `GET` | `/api/nearby` | `lat`, `lon` | Get weather for nearby places |
| `POST` | `/data` | `name` | Get current weather for a city |
| `POST` | `/users` | `msg: "register"`, `uname`, `email`, `city`, `pwd` | Create an account |
| `POST` | `/users` | `msg: "login"`, `email`, `pwd` | Log in |
| `POST` | `/users` | `msg: "update"`, `email`, `new_id` | Change a saved location |

`GET` requests use query parameters and `POST` requests send JSON. The server adds the API key, so it never reaches the browser. `city` and `new_id` are OpenWeatherMap city IDs.

## Project structure

```
weather-app/
├── server.js                         Express server, database queries and API calls
├── .env.example                      Template for your API key
├── package.json
└── public/
    ├── index.html                    The app's single page
    ├── style.css
    ├── images/
    └── javascript/
        ├── RetrieveWeatherData.js    City search
        ├── display_5day.js           Forecast for a searched city
        ├── location_display.js       Weather shown when the page loads
        ├── city_recommendations.js   Nearby places
        ├── GetCityID.js              Geolocation and location updates
        ├── register.js               Registration
        ├── login.js                  Login
        ├── checkLogin.js             Login state and logout
        ├── form_animation.js         Switches between login and register
        └── popup.js                  Opens and closes the login window
```

## Limitations

This is a learning project and isn't ready for public hosting:

- Passwords are stored unencrypted, so don't use a real one.
- Database queries include user input directly, which leaves them open to SQL injection.
- The five forecast icons come from consecutive 3-hour forecasts, not from five separate days as labelled.
- Wind speed is labelled km/h, but the values are in metres per second.
