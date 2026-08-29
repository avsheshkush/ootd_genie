import { getWeatherData } from '../services/weatherService.js';

export const getWeather = async (req, res) => {
  try {
    const { latitude, longitude } = req.query;
    const weather = await getWeatherData(latitude, longitude);
    res.status(200).json({ success: true, weather });
  } catch (error) {
    console.error('Weather Route Error:', error);
    res.status(500).json({ error: 'Failed to fetch weather data' });
  }
};
