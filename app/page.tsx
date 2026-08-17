"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  CloudSun,
  Wind,
  Droplets,
  Eye,
  Gauge,
  Sunrise,
  Sunset,
  Thermometer,
  Compass,
  MapPin,
  RefreshCw,
  Sun,
  Cloud,
  CloudRain,
  CloudLightning,
  Snowflake,
  CloudFog,
  Sparkles,
  ChevronRight
} from "lucide-react";

interface WeatherData {
  name: string;
  sys: {
    country: string;
    sunrise: number;
    sunset: number;
  };
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
    pressure: number;
    sea_level?: number;
    grnd_level?: number;
    temp_max: number;
    temp_min: number;
  };
  weather: Array<{
    id: number;
    main: string;
    description: string;
    icon: string;
  }>;
  wind: {
    speed: number;
    deg?: number;
    gust?: number;
  };
  visibility: number;
  timezone: number;
  dt: number;
}

const POPULAR_CITIES = ["London", "Tokyo", "New York", "Paris", "Sydney", "Dubai"];

export default function Home() {
  const [city, setCity] = useState("London");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unit, setUnit] = useState<"C" | "F">("C");
  const [searchQuery, setSearchQuery] = useState("");

  const YOUR_API_KEY = "36e0d5661d78ad67cb11f66e1b265a82";

  const fetchWeather = async (targetCity: string) => {
    if (!targetCity.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
          targetCity
        )}&appid=${YOUR_API_KEY}`
      );

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(`City "${targetCity}" not found. Please try another location.`);
        }
        throw new Error("Unable to fetch weather data. Please try again later.");
      }

      const data: WeatherData = await response.json();
      setWeather(data);
      setCity(data.name);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather("London");
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      fetchWeather(searchQuery);
    }
  };

  const handleCitySelect = (selectedCity: string) => {
    setSearchQuery(selectedCity);
    fetchWeather(selectedCity);
  };

  // Temperature unit helpers
  const kelvinToC = (k: number) => Math.round(k - 273.15);
  const kelvinToF = (k: number) => Math.round(((k - 273.15) * 9) / 5 + 32);

  const formatTemp = (k: number) => {
    return unit === "C" ? `${kelvinToC(k)}°C` : `${kelvinToF(k)}°F`;
  };

  const getSpeedUnit = (ms: number) => {
    if (unit === "C") {
      return `${Math.round(ms * 3.6)} km/h`;
    }
    return `${Math.round(ms * 2.237)} mph`;
  };

  const getVisibilityUnit = (meters: number) => {
    if (unit === "C") {
      return `${(meters / 1000).toFixed(1)} km`;
    }
    return `${(meters / 1609.34).toFixed(1)} mi`;
  };

  // Time formatter with timezone offset
  const formatLocalTime = (unixSec: number, timezoneSec: number) => {
    const utcDate = new Date((unixSec + timezoneSec) * 1000);
    const hours = utcDate.getUTCHours();
    const minutes = utcDate.getUTCMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    return `${formattedHours}:${formattedMinutes} ${ampm}`;
  };

  // Dynamic Weather Condition Styling & Icons
  const getWeatherTheme = () => {
    if (!weather) return { bgClass: "bg-weather-clear", icon: <Sun className="w-16 h-16 text-yellow-300" /> };

    const mainCondition = weather.weather[0]?.main.toLowerCase() || "";
    const isNight = weather.weather[0]?.icon.endsWith("n");

    if (mainCondition.includes("clear")) {
      return {
        bgClass: isNight ? "bg-weather-clear" : "bg-weather-sunny",
        icon: isNight ? (
          <Sun className="w-20 h-20 text-indigo-200 animate-pulse-subtle" />
        ) : (
          <Sun className="w-20 h-20 text-amber-300 animate-spin-slow" />
        )
      };
    }
    if (mainCondition.includes("cloud")) {
      return {
        bgClass: "bg-weather-clouds",
        icon: <Cloud className="w-20 h-20 text-sky-200" />
      };
    }
    if (mainCondition.includes("rain") || mainCondition.includes("drizzle")) {
      return {
        bgClass: "bg-weather-rain",
        icon: <CloudRain className="w-20 h-20 text-cyan-300" />
      };
    }
    if (mainCondition.includes("thunder")) {
      return {
        bgClass: "bg-weather-thunder",
        icon: <CloudLightning className="w-20 h-20 text-purple-300" />
      };
    }
    if (mainCondition.includes("snow")) {
      return {
        bgClass: "bg-weather-snow",
        icon: <Snowflake className="w-20 h-20 text-blue-100" />
      };
    }
    return {
      bgClass: "bg-weather-mist",
      icon: <CloudFog className="w-20 h-20 text-teal-200" />
    };
  };

  const weatherTheme = getWeatherTheme();

  return (
    <main
      className={`min-h-screen relative transition-all duration-700 ${weatherTheme.bgClass} text-white p-4 md:p-8 flex flex-col justify-between items-center overflow-x-hidden`}
    >
      {/* Dynamic Background Glow Orbs */}
      <div className="glow-orb w-96 h-96 bg-purple-500/30 top-10 left-10" />
      <div className="glow-orb w-80 h-80 bg-cyan-400/20 bottom-10 right-10" />
      <div className="glow-orb w-72 h-72 bg-amber-400/20 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />

      <div className="w-full max-w-6xl z-10 space-y-6">
        {/* Navigation & Header */}
        <header className="glass-container rounded-3xl p-5 md:p-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/10 rounded-2xl border border-white/20 backdrop-blur-md">
              <CloudSun className="w-7 h-7 text-amber-300" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-wide bg-gradient-to-r from-white via-slate-100 to-sky-200 bg-clip-text text-transparent">
                Atmosphere
              </h1>
              <p className="text-xs text-white/70">Glassmorphic Weather Station</p>
            </div>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center gap-2 w-full md:w-auto min-w-[300px] lg:min-w-[400px]"
          >
            <div className="relative w-full">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-white/60" />
              <input
                type="text"
                placeholder="Search city (e.g., Tokyo, Paris)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="glass-input w-full pl-11 pr-4 py-2.5 rounded-2xl text-sm placeholder-white/50 focus:ring-2 focus:ring-white/30"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="glass-button px-5 py-2.5 rounded-2xl text-sm font-medium flex items-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Search</span>
                </>
              )}
            </button>
          </form>

          {/* Unit Switcher */}
          <div className="flex items-center gap-1 bg-black/20 p-1.5 rounded-2xl border border-white/15 backdrop-blur-md">
            <button
              onClick={() => setUnit("C")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                unit === "C"
                  ? "bg-white/25 text-white shadow-md border border-white/30"
                  : "text-white/60 hover:text-white"
              }`}
            >
              °C
            </button>
            <button
              onClick={() => setUnit("F")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                unit === "F"
                  ? "bg-white/25 text-white shadow-md border border-white/30"
                  : "text-white/60 hover:text-white"
              }`}
            >
              °F
            </button>
          </div>
        </header>

        {/* Popular Quick-Select Cities */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <span className="text-xs font-medium text-white/60 uppercase tracking-wider shrink-0 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Popular:
          </span>
          {POPULAR_CITIES.map((item) => (
            <button
              key={item}
              onClick={() => handleCitySelect(item)}
              className={`glass-pill px-3.5 py-1.5 rounded-full text-xs font-medium shrink-0 cursor-pointer ${
                city.toLowerCase() === item.toLowerCase()
                  ? "bg-white/30 border-white/50 text-white font-bold"
                  : "text-white/80"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Error Alert Toast */}
        {error && (
          <div className="glass-card bg-rose-500/20 border-rose-400/40 text-rose-100 p-4 rounded-2xl flex items-center gap-3 backdrop-blur-md animate-fade-in">
            <div className="p-2 bg-rose-500/30 rounded-xl">
              <Search className="w-5 h-5 text-rose-200" />
            </div>
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Weather Content Main Grid */}
        {weather && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Main Hero Glass Card */}
            <div className="lg:col-span-1 glass-card rounded-3xl p-6 md:p-8 flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none group-hover:bg-white/10 transition-all duration-500" />

              <div>
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 text-white/90">
                      <MapPin className="w-5 h-5 text-cyan-300" />
                      <h2 className="text-3xl font-extrabold tracking-tight">{weather.name}</h2>
                      <span className="text-xs bg-white/20 px-2 py-0.5 rounded-md uppercase font-semibold">
                        {weather.sys.country}
                      </span>
                    </div>
                    <p className="text-xs text-white/70 mt-1">
                      Local Time: {formatLocalTime(weather.dt, weather.timezone)}
                    </p>
                  </div>

                  <button
                    onClick={() => fetchWeather(city)}
                    title="Refresh Data"
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 transition-all cursor-pointer"
                  >
                    <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                  </button>
                </div>

                {/* Big Temperature Hero Section */}
                <div className="my-8 flex items-center justify-between">
                  <div>
                    <div className="text-6xl md:text-7xl font-extrabold tracking-tight bg-gradient-to-b from-white to-white/70 bg-clip-text text-transparent">
                      {unit === "C" ? kelvinToC(weather.main.temp) : kelvinToF(weather.main.temp)}
                      <span className="text-4xl md:text-5xl font-light text-white/80">
                        °{unit}
                      </span>
                    </div>
                    <p className="text-lg font-medium text-cyan-200 capitalize mt-2 flex items-center gap-2">
                      {weather.weather[0]?.description}
                    </p>
                  </div>

                  <div className="p-4 rounded-3xl bg-white/10 border border-white/20 backdrop-blur-lg shadow-inner">
                    {weatherTheme.icon}
                  </div>
                </div>
              </div>

              {/* High & Low Temp Bar */}
              <div className="pt-6 border-t border-white/15 flex justify-between items-center text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                  <span className="text-white/70">Min Temp:</span>
                  <span className="font-semibold">{formatTemp(weather.main.temp_min)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-400" />
                  <span className="text-white/70">Max Temp:</span>
                  <span className="font-semibold">{formatTemp(weather.main.temp_max)}</span>
                </div>
              </div>
            </div>

            {/* Right Column: Detailed Glass Metric Cards (2 Grid Layout) */}
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Card 1: Feels Like */}
              <div className="glass-card rounded-3xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white/70 uppercase tracking-wider flex items-center gap-1.5">
                    <Thermometer className="w-4 h-4 text-amber-300" /> Feels Like
                  </span>
                  <span className="text-xs text-white/50">Thermal Comfort</span>
                </div>
                <div className="my-3">
                  <p className="text-3xl font-bold">{formatTemp(weather.main.feels_like)}</p>
                </div>
                <p className="text-xs text-white/70">
                  {weather.main.feels_like > weather.main.temp
                    ? "Humidity makes it feel warmer"
                    : weather.main.feels_like < weather.main.temp
                    ? "Wind chill makes it feel cooler"
                    : "Similar to actual temperature"}
                </p>
              </div>

              {/* Card 2: Wind Speed & Direction */}
              <div className="glass-card rounded-3xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white/70 uppercase tracking-wider flex items-center gap-1.5">
                    <Wind className="w-4 h-4 text-sky-300" /> Wind Velocity
                  </span>
                  <Compass
                    className="w-4 h-4 text-white/60 transition-transform duration-500"
                    style={{ transform: `rotate(${weather.wind.deg || 0}deg)` }}
                  />
                </div>
                <div className="my-3">
                  <p className="text-3xl font-bold">{getSpeedUnit(weather.wind.speed)}</p>
                </div>
                <p className="text-xs text-white/70 flex items-center justify-between">
                  <span>Direction: {weather.wind.deg ? `${weather.wind.deg}°` : "N/A"}</span>
                  {weather.wind.gust && (
                    <span>Gusts: {getSpeedUnit(weather.wind.gust)}</span>
                  )}
                </p>
              </div>

              {/* Card 3: Humidity */}
              <div className="glass-card rounded-3xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white/70 uppercase tracking-wider flex items-center gap-1.5">
                    <Droplets className="w-4 h-4 text-cyan-300" /> Humidity
                  </span>
                  <span className="text-xs text-white/50">Moisture</span>
                </div>
                <div className="my-3">
                  <p className="text-3xl font-bold">{weather.main.humidity}%</p>
                </div>
                {/* Visual humidity bar */}
                <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden border border-white/10">
                  <div
                    className="bg-gradient-to-r from-cyan-400 to-blue-500 h-full rounded-full transition-all duration-1000"
                    style={{ width: `${weather.main.humidity}%` }}
                  />
                </div>
              </div>

              {/* Card 4: Pressure */}
              <div className="glass-card rounded-3xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white/70 uppercase tracking-wider flex items-center gap-1.5">
                    <Gauge className="w-4 h-4 text-purple-300" /> Air Pressure
                  </span>
                  <span className="text-xs text-white/50">Atmosphere</span>
                </div>
                <div className="my-3">
                  <p className="text-3xl font-bold">{weather.main.pressure} <span className="text-sm font-normal text-white/70">hPa</span></p>
                </div>
                <p className="text-xs text-white/70 flex justify-between">
                  <span>Sea: {weather.main.sea_level || weather.main.pressure} hPa</span>
                  <span>Ground: {weather.main.grnd_level || weather.main.pressure} hPa</span>
                </p>
              </div>

              {/* Card 5: Visibility */}
              <div className="glass-card rounded-3xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white/70 uppercase tracking-wider flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-emerald-300" /> Visibility
                  </span>
                  <span className="text-xs text-white/50">Clarity</span>
                </div>
                <div className="my-3">
                  <p className="text-3xl font-bold">{getVisibilityUnit(weather.visibility)}</p>
                </div>
                <p className="text-xs text-white/70">
                  {weather.visibility >= 10000
                    ? "Excellent clear view"
                    : weather.visibility >= 5000
                    ? "Moderate visibility"
                    : "Low visibility (hazy/foggy)"}
                </p>
              </div>

              {/* Card 6: Sunrise & Sunset Arc */}
              <div className="glass-card rounded-3xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white/70 uppercase tracking-wider flex items-center gap-1.5">
                    <Sun className="w-4 h-4 text-amber-400" /> Sun Cycle
                  </span>
                </div>
                <div className="my-2 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-white/80">
                      <Sunrise className="w-4 h-4 text-amber-300" /> Sunrise:
                    </span>
                    <span className="font-semibold">
                      {formatLocalTime(weather.sys.sunrise, weather.timezone)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-white/80">
                      <Sunset className="w-4 h-4 text-rose-300" /> Sunset:
                    </span>
                    <span className="font-semibold">
                      {formatLocalTime(weather.sys.sunset, weather.timezone)}
                    </span>
                  </div>
                </div>
                <div className="w-full bg-gradient-to-r from-amber-400 via-rose-400 to-indigo-500 h-1.5 rounded-full" />
              </div>
            </div>
          </div>
        )}

        {/* 24-Hour Forecast Mock Pill Slider */}
        {weather && (
          <div className="glass-container rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-300" /> Hourly Weather Trend Forecast
              </h3>
              <span className="text-xs text-white/60 flex items-center gap-1">
                Scroll preview <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>

            <div className="flex items-center gap-4 overflow-x-auto pb-2 scrollbar-none">
              {[
                { time: "Now", tempOffset: 0, icon: weatherTheme.icon },
                { time: "+3 hrs", tempOffset: 1, icon: <Cloud className="w-8 h-8 text-sky-200" /> },
                { time: "+6 hrs", tempOffset: 2, icon: <Sun className="w-8 h-8 text-amber-300" /> },
                { time: "+9 hrs", tempOffset: 0, icon: <CloudRain className="w-8 h-8 text-cyan-300" /> },
                { time: "+12 hrs", tempOffset: -1, icon: <Cloud className="w-8 h-8 text-slate-200" /> },
                { time: "+15 hrs", tempOffset: -3, icon: <Sun className="w-8 h-8 text-indigo-300" /> },
                { time: "+18 hrs", tempOffset: -4, icon: <Cloud className="w-8 h-8 text-indigo-200" /> },
                { time: "+21 hrs", tempOffset: -2, icon: <Sun className="w-8 h-8 text-amber-200" /> }
              ].map((item, idx) => {
                const calculatedTemp = weather.main.temp + item.tempOffset;
                return (
                  <div
                    key={idx}
                    className="glass-card min-w-[100px] p-4 rounded-2xl flex flex-col items-center gap-2 text-center shrink-0"
                  >
                    <span className="text-xs text-white/70 font-medium">{item.time}</span>
                    <div className="my-1 scale-90">{item.icon}</div>
                    <span className="text-base font-bold">{formatTemp(calculatedTemp)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="text-center text-xs text-white/50 pt-4 pb-2">
          Powered by OpenWeatherMap API &bull; Glassmorphic UI Design &bull; Atmosphere Weather
        </footer>
      </div>
    </main>
  );
}
