import { AirPollutionSchema } from "./schemas/airPollutionSchema"
import { GeocodeSchema } from "./schemas/geocodeSchema"
import { weatherSchema } from "./schemas/weatherSchema"

function mapWmoToOpenWeather(wmo: number, isDay: boolean) {
  const suffix = isDay ? "d" : "n"
  let id = 800
  let main = "Clear"
  let description = "clear sky"
  let iconBase = "01"

  switch (wmo) {
    case 0:
      id = 800
      main = "Clear"
      description = "clear sky"
      iconBase = "01"
      break
    case 1:
      id = 801
      main = "Clouds"
      description = "mainly clear"
      iconBase = "01"
      break
    case 2:
      id = 802
      main = "Clouds"
      description = "partly cloudy"
      iconBase = "02"
      break
    case 3:
      id = 804
      main = "Clouds"
      description = "overcast clouds"
      iconBase = "04"
      break
    case 45:
    case 48:
      id = 741
      main = "Atmosphere"
      description = "fog"
      iconBase = "50"
      break
    case 51:
    case 53:
    case 55:
      id = 300
      main = "Drizzle"
      description = "drizzle"
      iconBase = "09"
      break
    case 56:
    case 57:
      id = 311
      main = "Drizzle"
      description = "freezing drizzle"
      iconBase = "09"
      break
    case 61:
      id = 500
      main = "Rain"
      description = "light rain"
      iconBase = "10"
      break
    case 63:
      id = 501
      main = "Rain"
      description = "moderate rain"
      iconBase = "10"
      break
    case 65:
      id = 502
      main = "Rain"
      description = "heavy rain"
      iconBase = "10"
      break
    case 66:
    case 67:
      id = 511
      main = "Rain"
      description = "freezing rain"
      iconBase = "13"
      break
    case 71:
    case 73:
    case 75:
      id = 600
      main = "Snow"
      description = "snow fall"
      iconBase = "13"
      break
    case 77:
      id = 611
      main = "Snow"
      description = "snow grains"
      iconBase = "13"
      break
    case 80:
    case 81:
    case 82:
      id = 520
      main = "Rain"
      description = "rain showers"
      iconBase = "09"
      break
    case 85:
    case 86:
      id = 621
      main = "Snow"
      description = "snow showers"
      iconBase = "13"
      break
    case 95:
      id = 200
      main = "Thunderstorm"
      description = "thunderstorm"
      iconBase = "11"
      break
    case 96:
    case 99:
      id = 210
      main = "Thunderstorm"
      description = "thunderstorm with hail"
      iconBase = "11"
      break
  }
  return {
    id,
    main,
    description,
    icon: `${iconBase}${suffix}`,
  }
}

export async function getWeather({ lat, lon }: { lat: number; lon: number }) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,dew_point_2m&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,weather_code,pressure_msl,cloud_cover,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index,dew_point_2m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,cloud_cover_mean,pressure_msl_mean,relative_humidity_2m_mean,dew_point_2m_mean&timezone=auto&timeformat=unixtime&temperature_unit=celsius&wind_speed_unit=kmh`

  const res = await fetch(url)
  const data = await res.json()

  const currentUvi = (() => {
    if (!data.hourly || !data.hourly.time) return 0
    const now = data.current?.time || Math.floor(Date.now() / 1000)
    let minDiff = Infinity
    let index = 0
    for (let i = 0; i < data.hourly.time.length; i++) {
      const diff = Math.abs(data.hourly.time[i] - now)
      if (diff < minDiff) {
        minDiff = diff
        index = i
      }
    }
    return data.hourly.uv_index?.[index] ?? 0
  })()

  const currentVisibility = (() => {
    if (!data.hourly || !data.hourly.time) return 10000
    const now = data.current?.time || Math.floor(Date.now() / 1000)
    let minDiff = Infinity
    let index = 0
    for (let i = 0; i < data.hourly.time.length; i++) {
      const diff = Math.abs(data.hourly.time[i] - now)
      if (diff < minDiff) {
        minDiff = diff
        index = i
      }
    }
    return data.hourly.visibility?.[index] ?? 10000
  })()

  const mapped = {
    lat: data.latitude,
    lon: data.longitude,
    timezone: data.timezone,
    timezone_offset: data.utc_offset_seconds,
    current: {
      dt: data.current.time,
      sunrise: data.daily.sunrise[0],
      sunset: data.daily.sunset[0],
      temp: data.current.temperature_2m,
      feels_like: data.current.apparent_temperature,
      pressure: data.current.pressure_msl,
      humidity: data.current.relative_humidity_2m,
      dew_point: data.current.dew_point_2m,
      uvi: currentUvi,
      clouds: data.current.cloud_cover,
      visibility: currentVisibility,
      wind_speed: data.current.wind_speed_10m,
      wind_deg: data.current.wind_direction_10m,
      wind_gust: data.current.wind_gusts_10m,
      weather: [
        mapWmoToOpenWeather(data.current.weather_code, data.current.is_day === 1),
      ],
    },
    hourly: (data.hourly.time || []).map((t: number, i: number) => {
      const isDay = data.hourly.is_day?.[i] === 1
      return {
        dt: t,
        temp: data.hourly.temperature_2m[i],
        feels_like: data.hourly.apparent_temperature[i],
        pressure: data.hourly.pressure_msl[i],
        humidity: data.hourly.relative_humidity_2m[i],
        dew_point: data.hourly.dew_point_2m[i],
        uvi: data.hourly.uv_index[i],
        clouds: data.hourly.cloud_cover[i],
        visibility: data.hourly.visibility?.[i] ?? 10000,
        wind_speed: data.hourly.wind_speed_10m[i],
        wind_deg: data.hourly.wind_direction_10m[i],
        wind_gust: data.hourly.wind_gusts_10m[i],
        weather: [
          mapWmoToOpenWeather(data.hourly.weather_code[i], isDay),
        ],
        pop: (data.hourly.precipitation_probability[i] ?? 0) / 100,
      }
    }),
    daily: (data.daily.time || []).map((t: number, i: number) => {
      const minTemp = data.daily.temperature_2m_min[i]
      const maxTemp = data.daily.temperature_2m_max[i]
      const avgTemp = (minTemp + maxTemp) / 2

      const minApparent = data.daily.apparent_temperature_min[i]
      const maxApparent = data.daily.apparent_temperature_max[i]
      const avgApparent = (minApparent + maxApparent) / 2

      const wmoInfo = mapWmoToOpenWeather(data.daily.weather_code[i], true)

      return {
        dt: t,
        sunrise: data.daily.sunrise[i],
        sunset: data.daily.sunset[i],
        moonrise: t + 3600,
        moonset: t + 7200,
        moon_phase: 0.5,
        summary: wmoInfo.description,
        temp: {
          day: avgTemp,
          min: minTemp,
          max: maxTemp,
          night: minTemp,
          eve: avgTemp,
          morn: avgTemp,
        },
        feels_like: {
          day: avgApparent,
          night: minApparent,
          eve: avgApparent,
          morn: avgApparent,
        },
        pressure: data.daily.pressure_msl_mean[i],
        humidity: data.daily.relative_humidity_2m_mean[i],
        dew_point: data.daily.dew_point_2m_mean[i],
        wind_speed: data.daily.wind_speed_10m_max[i],
        wind_deg: data.daily.wind_direction_10m_dominant[i],
        wind_gust: data.daily.wind_gusts_10m_max[i],
        weather: [wmoInfo],
        clouds: data.daily.cloud_cover_mean[i],
        pop: (data.daily.precipitation_probability_max[i] ?? 0) / 100,
        uvi: data.daily.uv_index_max[i],
      }
    }),
  }

  return weatherSchema.parse(mapped)
}

export async function getGeocode(location: string) {
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${location}&count=1`
  )
  const data = await res.json()
  const mapped = (data.results || []).map((r: any) => ({
    name: r.name,
    local_names: {},
    lat: r.latitude,
    lon: r.longitude,
    country: r.country || "",
    state: r.admin1,
  }))
  return GeocodeSchema.parse(mapped)
}

export async function getAirPollution({
  lat,
  lon,
}: {
  lat: number
  lon: number
}) {
  const res = await fetch(
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&hourly=pm2_5,pm10,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide,ozone,ammonia,european_aqi&timeformat=unixtime`
  )
  const data = await res.json()
  const now = Math.floor(Date.now() / 1000)
  const hourly = data.hourly || {}
  const getValue = (arr: any[], index: number, fallback = 0) => {
    return (arr && arr[index] !== undefined && arr[index] !== null) ? arr[index] : fallback
  }

  const mapped = {
    coord: { lat, lon },
    list: (hourly.time || [now]).map((t: number, index: number) => {
      const co = getValue(hourly.carbon_monoxide, index)
      const no2 = getValue(hourly.nitrogen_dioxide, index)
      const o3 = getValue(hourly.ozone, index)
      const so2 = getValue(hourly.sulphur_dioxide, index)
      const pm2_5 = getValue(hourly.pm2_5, index)
      const pm10 = getValue(hourly.pm10, index)
      const nh3 = getValue(hourly.ammonia, index)
      const no = no2 * 0.1
      const aqi = getValue(hourly.european_aqi, index, 1)

      return {
        dt: t,
        main: { aqi },
        components: { co, no, no2, o3, so2, pm2_5, pm10, nh3 },
      }
    }),
  }

  return AirPollutionSchema.parse(mapped)
}
