
const apiKey = ""YOUR_API_KEY_HERE"";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");
const weatherCard = document.getElementById("weatherCard");

const cityName = document.getElementById("cityName");
const weatherIcon = document.getElementById("weatherIcon");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");

async function getWeather() {
    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name!";
        weatherCard.hidden = true;
        return;
    }

    if (apiKey === "YOUR_API_KEY_HERE") {
        message.textContent = "Please add your OpenWeatherMap API key in script.js.";
        return;
    }

    message.textContent = "Loading weather...";
    weatherCard.hidden = true;
    searchBtn.disabled = true;

    const apiURL = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
        const response = await fetch(apiURL, {
            signal: controller.signal
        });

        const data = await response.json();

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("City not found! Please check the spelling.");
            } else if (response.status === 401) {
                throw new Error("Invalid API key. Check your OpenWeatherMap key.");
            } else if (response.status === 429) {
                throw new Error("API request limit reached. Please try later.");
            } else {
                throw new Error(data.message || "Unable to get weather data.");
            }
        }

        cityName.textContent = `${data.name}, ${data.sys.country}`;
        temperature.textContent = `${Math.round(data.main.temp)}°C`;
        condition.textContent = data.weather[0].description;
        humidity.textContent = `${data.main.humidity}%`;
        wind.textContent = `${data.wind.speed} m/s`;

        const weatherType = data.weather[0].main.toLowerCase();

        if (weatherType.includes("cloud")) {
            weatherIcon.textContent = "☁️";
        } else if (weatherType.includes("rain") ||
                   weatherType.includes("drizzle")) {
            weatherIcon.textContent = "🌧️";
        } else if (weatherType.includes("clear")) {
            weatherIcon.textContent = "☀️";
        } else if (weatherType.includes("thunderstorm")) {
            weatherIcon.textContent = "⛈️";
        } else if (weatherType.includes("snow")) {
            weatherIcon.textContent = "❄️";
        } else if (weatherType.includes("mist") ||
                   weatherType.includes("fog") ||
                   weatherType.includes("haze")) {
            weatherIcon.textContent = "🌫️";
        } else {
            weatherIcon.textContent = "🌤️";
        }

        weatherCard.hidden = false;
        message.textContent = "";

    } catch (error) {
        if (error.name === "AbortError") {
            message.textContent = "Request timed out. Check your internet connection.";
        } else {
            message.textContent = error.message;
        }

        weatherCard.hidden = true;

    } finally {
        clearTimeout(timeoutId);
        searchBtn.disabled = false;
    }
}

searchBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});
