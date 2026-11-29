import axios from 'axios';

export const weatherService = {
  getLocation: () => new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Location access is unavailable. Enable location services to generate a weather-informed plan.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      position => resolve({
        lat: position.coords.latitude,
        lon: position.coords.longitude,
      }),
      error => {
        const message = error.code === error.PERMISSION_DENIED
          ? 'Location permission was denied. Allow location access to generate a weather-informed plan.'
          : 'Your farm location could not be determined. Try again when location services are available.';
        reject(new Error(message));
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }),

  getWeatherData: async (lat, lon) => {
    if (!Number.isFinite(lat) || !Number.isFinite(lon) ||
        lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      throw new Error('A valid farm location is required to retrieve weather data.');
    }

    const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: lat,
        longitude: lon,
        current: 'temperature_2m,relative_humidity_2m,wind_speed_10m',
        daily: 'precipitation_sum,temperature_2m_max,wind_speed_10m_max',
        hourly: 'relative_humidity_2m',
        timezone: 'auto',
        forecast_days: 2,
      },
    });
    return response.data;
  },
};
