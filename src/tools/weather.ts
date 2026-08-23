type GeocodingResult = {
  results?: Array<{
    name: string;
    latitude: number;
    longitude: number;
    country: string;
  }>;
};

type WeatherResult = {
  current?: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    precipitation: number;
    weather_code: number;
  };

  daily?: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    weather_code: number[];
  };
};

export async function getWeather(
  city: string,
  date: string = "today",
) {
  // 1. Trouver les coordonnées de la ville
  const geocodingUrl =
    `https://geocoding-api.open-meteo.com/v1/search` +
    `?name=${encodeURIComponent(city)}` +
    `&count=1` +
    `&language=fr` +
    `&format=json`;

  const geocodingResponse = await fetch(geocodingUrl);

  if (!geocodingResponse.ok) {
    throw new Error(
      "Impossible de contacter le service de géocodage",
    );
  }

  const geocoding =
    (await geocodingResponse.json()) as GeocodingResult;

  const location = geocoding.results?.[0];

  if (!location) {
    throw new Error(`Ville introuvable : ${city}`);
  }

  // 2. Météo actuelle
  if (date === "today") {
    const weatherUrl =
      `https://api.open-meteo.com/v1/forecast` +
      `?latitude=${location.latitude}` +
      `&longitude=${location.longitude}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code` +
      `&timezone=auto`;

    const weatherResponse = await fetch(weatherUrl);

    if (!weatherResponse.ok) {
      throw new Error(
        "Impossible de récupérer la météo",
      );
    }

    const weather =
      (await weatherResponse.json()) as WeatherResult;

    if (!weather.current) {
      throw new Error("Données météo indisponibles");
    }

    return {
      city: location.name,
      country: location.country,
      latitude: location.latitude,
      longitude: location.longitude,
      date: "today",
      temperature: weather.current.temperature_2m,
      apparentTemperature:
        weather.current.apparent_temperature,
      humidity:
        weather.current.relative_humidity_2m,
      precipitation:
        weather.current.precipitation,
      weatherCode:
        weather.current.weather_code,
    };
  }

  // 3. Prévisions sur les prochains jours
  const weatherUrl =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${location.latitude}` +
    `&longitude=${location.longitude}` +
    `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code` +
    `&forecast_days=7` +
    `&timezone=auto`;

  const weatherResponse = await fetch(weatherUrl);

  if (!weatherResponse.ok) {
    throw new Error(
      "Impossible de récupérer les prévisions météo",
    );
  }

  const weather =
    (await weatherResponse.json()) as WeatherResult;

  if (!weather.daily) {
    throw new Error(
      "Prévisions météo indisponibles",
    );
  }

  // Trouver l'index correspondant à la date demandée
  let targetDate: string;

  if (date === "tomorrow") {
    const tomorrow = new Date();

    tomorrow.setDate(
      tomorrow.getDate() + 1,
    );

    targetDate = tomorrow
      .toISOString()
      .split("T")[0];
  } else {
    // Permet aussi de fournir directement :
    // 2026-08-24
    targetDate = date;
  }

  const index =
    weather.daily.time.indexOf(targetDate);

  if (index === -1) {
    throw new Error(
      `Prévisions indisponibles pour ${targetDate}`,
    );
  }

  return {
    city: location.name,
    country: location.country,
    latitude: location.latitude,
    longitude: location.longitude,

    date: targetDate,

    temperatureMax:
      weather.daily.temperature_2m_max[index],

    temperatureMin:
      weather.daily.temperature_2m_min[index],

    precipitation:
      weather.daily.precipitation_sum[index],

    weatherCode:
      weather.daily.weather_code[index],
  };
}