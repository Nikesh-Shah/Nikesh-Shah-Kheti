import { getWeatherByLocation, getWeatherByCity } from '../services/weatherService.js';

export const getCurrentWeather = async (req, res) => {
  try {
    const { lat, lon, city } = req.query;
    
    let weatherData;
    
    if (city) {
      weatherData = await getWeatherByCity(city);
    } else if (lat && lon) {
      weatherData = await getWeatherByLocation(parseFloat(lat), parseFloat(lon));
    } else {
      // Default to Kathmandu Valley
      weatherData = await getWeatherByLocation();
    }
    
    res.status(200).json({
      success: true,
      data: weatherData
    });
  } catch (error) {
    console.error('Weather Controller Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch weather data'
    });
  }
};

export const getWeatherHealth = async (req, res) => {
  try {
    // Test API connection with Kathmandu coordinates
    const testWeather = await getWeatherByLocation(27.7172, 85.3240);
    
    res.status(200).json({
      success: true,
      message: 'Weather API is operational',
      data: {
        location: testWeather.currentWeather.location,
        temperature: testWeather.currentWeather.temperature
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Weather API connection failed',
      error: error.message
    });
  }
};
