import axios from 'axios';

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY ;
const OPENWEATHER_BASE_URL = process.env.OPENWEATHER_BASE_URL ;
const USE_MOCK_DATA = process.env.USE_MOCK_WEATHER === 'true';

const getMockWeatherData = (location = 'Kathmandu Valley') => {
  return {
    currentWeather: {
      location: location,
      temperature: Math.round(18 + Math.random() * 8), 
      feelsLike: Math.round(20 + Math.random() * 8),
      condition: ['Clear', 'Partly Cloudy', 'Cloudy'][Math.floor(Math.random() * 3)],
      description: 'pleasant weather',
      humidity: Math.round(55 + Math.random() * 25), 
      windSpeed: Math.round(8 + Math.random() * 8), 
      uvIndex: Math.round(4 + Math.random() * 4), 
      visibility: 10,
      sunrise: '5:45 AM',
      sunset: '6:30 PM',
      icon: '02d'
    },
    hourlyForecast: [
      { time: 'Now', temp: 24, condition: 'Clear', icon: '01d' },
      { time: '3 PM', temp: 26, condition: 'Clear', icon: '01d' },
      { time: '6 PM', temp: 23, condition: 'Partly Cloudy', icon: '02n' },
      { time: '9 PM', temp: 20, condition: 'Cloudy', icon: '03n' },
      { time: '12 AM', temp: 18, condition: 'Cloudy', icon: '03n' },
      { time: '3 AM', temp: 16, condition: 'Clear', icon: '01n' },
    ],
    dailyForecast: [
      { day: 'Today', high: 28, low: 18, condition: 'Clear', icon: '01d', rain: 10 },
      { day: 'Tomorrow', high: 25, low: 17, condition: 'Rain', icon: '10d', rain: 80 },
      { day: 'Wed', high: 26, low: 19, condition: 'Cloudy', icon: '03d', rain: 30 },
      { day: 'Thu', high: 29, low: 20, condition: 'Clear', icon: '01d', rain: 5 },
      { day: 'Fri', high: 27, low: 18, condition: 'Partly Cloudy', icon: '02d', rain: 20 },
    ],
    farmingTip: 'Pleasant weather conditions. Good time for planting and field work. Monitor moisture levels regularly.'
  };
};

export const getWeatherByLocation = async (lat = 27.7172, lon = 85.3240) => {
  if (USE_MOCK_DATA) {
    console.log('Using mock weather data for coordinates:', lat, lon);
    
    let locationName = 'Kathmandu Valley';
    try {
      const geoUrl = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`;
      const geoResponse = await axios.get(geoUrl, {
        headers: {
          'User-Agent': 'KhetiApp/1.0' 
        }
      });
      
      if (geoResponse.data && geoResponse.data.address) {
        const address = geoResponse.data.address;
        locationName = address.city || 
                      address.town || 
                      address.village || 
                      address.municipality || 
                      address.county || 
                      address.state || 
                      'Unknown Location';
        
        console.log('Got location name:', locationName);
        console.log('Full address:', address);
      } else {
        console.log('No location data returned');
      }
    } catch (error) {
      console.log('Could not fetch location name:', error.message);
      console.log('Using default location name');
    }
    
    return getMockWeatherData(locationName);
  }

  try {
    
    const currentWeatherUrl = `${OPENWEATHER_BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${OPENWEATHER_API_KEY}`;
    const forecastUrl = `${OPENWEATHER_BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${OPENWEATHER_API_KEY}`;

    const [currentResponse, forecastResponse] = await Promise.all([
      axios.get(currentWeatherUrl),
      axios.get(forecastUrl)
    ]);

    const current = currentResponse.data;
    const forecast = forecastResponse.data;

    const currentWeather = {
      location: current.name || 'Kathmandu Valley',
      temperature: Math.round(current.main.temp),
      feelsLike: Math.round(current.main.feels_like),
      condition: current.weather[0].main,
      description: current.weather[0].description,
      humidity: current.main.humidity,
      windSpeed: Math.round(current.wind.speed * 3.6), 
      uvIndex: 0, 
      visibility: Math.round(current.visibility / 1000), 
      sunrise: new Date(current.sys.sunrise * 1000).toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit', 
        hour12: true 
      }),
      sunset: new Date(current.sys.sunset * 1000).toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit', 
        hour12: true 
      }),
      icon: current.weather[0].icon
    };

    const hourlyForecast = forecast.list.slice(0, 6).map(item => ({
      time: new Date(item.dt * 1000).toLocaleTimeString('en-US', { 
        hour: 'numeric',
        hour12: true 
      }),
      temp: Math.round(item.main.temp),
      condition: item.weather[0].main,
      icon: item.weather[0].icon
    }));

    const dailyForecast = [];
    const processedDays = new Set();
    
    forecast.list.forEach(item => {
      const date = new Date(item.dt * 1000);
      const day = date.toLocaleDateString('en-US', { weekday: 'short' });
      const dateKey = date.toDateString();
      
      if (!processedDays.has(dateKey) && dailyForecast.length < 5) {
        const hour = date.getHours();
        if (hour >= 11 && hour <= 14) { 
          processedDays.add(dateKey);
          dailyForecast.push({
            day: dailyForecast.length === 0 ? 'Today' : dailyForecast.length === 1 ? 'Tomorrow' : day,
            high: Math.round(item.main.temp_max),
            low: Math.round(item.main.temp_min),
            condition: item.weather[0].main,
            icon: item.weather[0].icon,
            rain: item.pop ? Math.round(item.pop * 100) : 0 
          });
        }
      }
    });

    const farmingTip = generateFarmingTip(current, dailyForecast);

    return {
      currentWeather,
      hourlyForecast,
      dailyForecast,
      farmingTip
    };
  } catch (error) {
    console.error('Weather API Error:', error.message);
    
    if (error.response?.status === 401) {
      console.warn('OpenWeatherMap API key invalid or not activated yet.');
      console.warn('Tip: New API keys take 2-10 hours to activate.');
      console.warn('Set USE_MOCK_WEATHER=true in .env to use mock data for development.');
      throw new Error('Weather API key not activated. Please wait 2-10 hours or use mock data.');
    }
    
    throw new Error('Failed to fetch weather data');
  }
};

const generateFarmingTip = (current, forecast) => {
  const tips = [];
  
  const willRain = forecast.some(day => day.rain > 60);
  if (willRain) {
    tips.push('Rain expected soon. Consider harvesting ripe crops and postpone irrigation.');
  }
  
  if (current.main.temp > 30) {
    tips.push('High temperatures expected. Ensure adequate irrigation and consider shade for sensitive crops.');
  }
  
  if (current.main.temp < 10) {
    tips.push('Cold weather ahead. Protect sensitive crops and consider covering young plants.');
  }
  
  if (current.main.humidity > 80) {
    tips.push('High humidity may increase disease risk. Monitor crops closely and ensure good air circulation.');
  }
  
  if (current.main.humidity < 40 && !willRain) {
    tips.push('Dry conditions persist. Increase watering frequency and consider mulching to retain moisture.');
  }
  
  if (current.main.temp >= 20 && current.main.temp <= 28 && current.main.humidity >= 40 && current.main.humidity <= 70) {
    tips.push('Ideal weather conditions for most crops. Good time for planting and field work.');
  }
  
  return tips[0] || 'Monitor weather conditions regularly for optimal farming decisions.';
};

export const getWeatherByCity = async (city = 'Kathmandu') => {
  if (USE_MOCK_DATA) {
    console.log(`Using mock weather data for ${city}`);
    return getMockWeatherData(city);
  }

  try {
    const geoUrl = `http://api.openweathermap.org/geo/1.0/direct?q=${city},NP&limit=1&appid=${OPENWEATHER_API_KEY}`;
    const geoResponse = await axios.get(geoUrl);
    
    if (geoResponse.data.length === 0) {
      throw new Error('City not found');
    }
    
    const { lat, lon } = geoResponse.data[0];
    return await getWeatherByLocation(lat, lon);
  } catch (error) {
    console.error('Weather Service Error:', error.message);
    
    if (error.response?.status === 401) {
      console.warn('OpenWeatherMap API key invalid or not activated yet.');
      console.warn('Tip: New API keys take 2-10 hours to activate.');
      console.warn('Set USE_MOCK_WEATHER=true in .env to use mock data for development.');
      throw new Error('Weather API key not activated. Please wait 2-10 hours or use mock data.');
    }
    
    throw new Error('Failed to fetch weather data for city');
  }
};
