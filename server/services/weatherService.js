const weatherCache = new Map();
const CACHE_DURATION_MS = 10 * 60 * 1000; // 10 minutes

/**
 * Reverse-geocode latitude and longitude into a human-readable city or locality name.
 */
export const getCityName = async (lat, lon) => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const geoUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
    const res = await fetch(geoUrl, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      const cityName = data.city || data.locality || data.principalSubdivision || data.countryName;
      if (cityName) return cityName;
    }
  } catch {
    // Fail silently to fallback
  }

  // Fallback to OpenStreetMap Nominatim
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);
    const osmUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`;
    const res = await fetch(osmUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': 'OOTDGenieApp/1.0' }
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      const cityName = data.address?.city || data.address?.town || data.address?.village || data.address?.municipality || data.address?.county;
      if (cityName) return cityName;
    }
  } catch {
    // Fail silently
  }

  return 'Local Area';
};

export const getWeatherData = async (lat, lon) => {
  let validLat = Number(lat);
  let validLon = Number(lon);
  
  if (
    isNaN(validLat) || validLat < -90 || validLat > 90 ||
    isNaN(validLon) || validLon < -180 || validLon > 180
  ) {
    validLat = 26.45;
    validLon = 80.33;
  }
  
  const cacheKey = `${validLat.toFixed(2)},${validLon.toFixed(2)}`;
  
  if (weatherCache.has(cacheKey)) {
    const cached = weatherCache.get(cacheKey);
    if (Date.now() - cached.timestamp < CACHE_DURATION_MS) {
      return cached.data;
    }
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${validLat}&longitude=${validLon}&current=temperature_2m,relative_humidity_2m,weather_code,is_day`;
    
    // Fetch weather and city name concurrently
    const [response, cityName] = await Promise.all([
      fetch(url),
      getCityName(validLat, validLon)
    ]);

    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    
    const responseData = await response.json();
    const current = responseData.current;
    
    const temp = current.temperature_2m;
    const wmoCode = current.weather_code;
    
    let tempClassification = 'mild';
    if (temp < 10) tempClassification = 'very_cold';
    else if (temp >= 10 && temp < 15) tempClassification = 'cold';
    else if (temp >= 15 && temp < 22) tempClassification = 'mild';
    else if (temp >= 22 && temp < 28) tempClassification = 'warm';
    else if (temp >= 28) tempClassification = 'hot';
    
    let weatherString = 'Unknown';
    let is_rainy = false;
    
    if (wmoCode === 0) weatherString = 'Clear';
    else if ([1, 2, 3].includes(wmoCode)) weatherString = 'Partly Cloudy / Overcast';
    else if ([45, 48].includes(wmoCode)) weatherString = 'Fog';
    else if ((wmoCode >= 51 && wmoCode <= 67) || (wmoCode >= 80 && wmoCode <= 82)) {
      weatherString = 'Rain / Drizzle';
      is_rainy = true;
    } else if ((wmoCode >= 71 && wmoCode <= 77) || [85, 86].includes(wmoCode)) {
      weatherString = 'Snow';
    } else if ([95, 96, 99].includes(wmoCode)) {
      weatherString = 'Thunderstorm';
      is_rainy = true;
    }
    
    const data = {
      city: cityName,
      temperature: temp,
      classification: tempClassification,
      weather_code: wmoCode,
      description: weatherString,
      is_rainy,
      is_day: current.is_day === 1
    };
    
    weatherCache.set(cacheKey, { timestamp: Date.now(), data });
    return data;
  } catch (error) {
    console.error('Weather fetch error:', error.message);
    return {
      city: 'Local Area',
      temperature: 20,
      classification: 'mild',
      weather_code: 0,
      description: 'Clear (Fallback)',
      is_rainy: false,
      is_day: true
    };
  }
};
