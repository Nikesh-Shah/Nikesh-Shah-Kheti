import { beforeAll, describe, expect, jest, test } from '@jest/globals';

process.env.USE_MOCK_WEATHER = 'true';
process.env.OPENWEATHER_API_KEY = 'dummy';
process.env.OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5';

const mockAxiosGet = jest.fn();

jest.unstable_mockModule('axios', () => ({
  default: {
    get: mockAxiosGet,
  },
}));

let getWeatherByLocation;
let getWeatherByCity;

beforeAll(async () => {
  const mod = await import('../services/weatherService.js');
  getWeatherByLocation = mod.getWeatherByLocation;
  getWeatherByCity = mod.getWeatherByCity;
});

describe('weatherService unit tests', () => {
  test('getWeatherByLocation uses reverse geocode city in mock mode', async () => {
    mockAxiosGet.mockResolvedValueOnce({
      data: {
        address: {
          city: 'Pokhara',
        },
      },
    });

    const result = await getWeatherByLocation(28.2096, 83.9856);

    expect(mockAxiosGet).toHaveBeenCalledTimes(1);
    expect(result.currentWeather.location).toBe('Pokhara');
    expect(Array.isArray(result.hourlyForecast)).toBe(true);
    expect(Array.isArray(result.dailyForecast)).toBe(true);
    expect(result).toHaveProperty('farmingTip');
  });

  test('getWeatherByLocation falls back to default location if reverse geocode fails', async () => {
    mockAxiosGet.mockRejectedValueOnce(new Error('network failed'));

    const result = await getWeatherByLocation(27.7172, 85.3240);

    expect(result.currentWeather.location).toBe('Kathmandu Valley');
  });

  test('getWeatherByCity returns mock weather with city as location in mock mode', async () => {
    const result = await getWeatherByCity('Lalitpur');

    expect(result.currentWeather.location).toBe('Lalitpur');
    expect(result.currentWeather).toHaveProperty('temperature');
  });
});
