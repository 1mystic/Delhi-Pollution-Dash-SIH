// API Client for Aura Dashboard
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export interface CurrentAQI {
  location: {
    id: number;
    name: string;
    latitude: number;
    longitude: number;
  };
  aqi: number;
  category: string;
  primary_pollutant: string;
  timestamp: string;
  pollutants: {
    'PM2.5': number;
    'PM10': number;
    'NO2': number;
    'SO2': number;
    'CO': number;
    'O3': number;
  };
  weather: {
    temperature: number;
    wind_speed: number;
    wind_direction: string;
    humidity: number;
  };
}

export interface TimeSeriesPoint {
  timestamp: string;
  aqi: number;
  pm25: number;
}

export interface TimeSeriesData {
  location_id: number;
  location_name: string;
  data: TimeSeriesPoint[];
}

export interface MapStation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  current_aqi: number;
  category: string;
  color: string;
}

export interface SourceContribution {
  location_id: number;
  location_name: string;
  timestamp: string;
  sources: {
    stubble_burning: number;
    vehicular: number;
    industrial: number;
    dust: number;
    other: number;
  };
}

export interface ForecastPoint {
  timestamp: string;
  aqi: number;
  confidence_lower: number;
  confidence_upper: number;
}

export interface Forecast {
  location_id: number;
  location_name: string;
  forecast: ForecastPoint[];
  model_version: string;
}

export interface Location {
  id: number;
  name: string;
  type: string;
  latitude: number;
  longitude: number;
}

class AuraAPI {
  private baseURL: string;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  private async request<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${this.baseURL}${endpoint}`);
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }
    return response.json();
  }

  // AQI Endpoints
  async getCurrentAQI(lat: number, lon: number): Promise<CurrentAQI> {
    return this.request<CurrentAQI>(`/aqi/now?lat=${lat}&lon=${lon}`);
  }

  async getTimeSeriesData(locationId: number, days: number = 30): Promise<TimeSeriesData> {
    return this.request<TimeSeriesData>(`/aqi/timeseries?location_id=${locationId}&days=${days}`);
  }

  async getMapStations(): Promise<MapStation[]> {
    return this.request<MapStation[]>('/aqi/map');
  }

  async getAQIStats(locationId: number): Promise<any> {
    return this.request(`/aqi/stats?location_id=${locationId}`);
  }

  // Source Contribution Endpoints
  async getSourceContribution(locationId: number): Promise<SourceContribution> {
    return this.request<SourceContribution>(`/sources/latest?location_id=${locationId}`);
  }

  async getSourceTrend(locationId: number, days: number = 30): Promise<any> {
    return this.request(`/sources/trend?location_id=${locationId}&days=${days}`);
  }

  // Forecast Endpoints
  async get72HourForecast(locationId: number): Promise<Forecast> {
    return this.request<Forecast>(`/forecast/72h?location_id=${locationId}`);
  }

  async getWeeklyForecast(locationId: number): Promise<any> {
    return this.request(`/forecast/weekly?location_id=${locationId}`);
  }

  // Locations
  async getLocations(): Promise<Location[]> {
    return this.request<Location[]>('/locations');
  }

  // Alerts
  async getAlerts(locationId?: number): Promise<any[]> {
    const query = locationId ? `?location_id=${locationId}` : '';
    return this.request(`/alerts${query}`);
  }

  // ML Forecasting (NEW!)
  async getMLForecast(locationId: number, hours: number = 24): Promise<MLForecast> {
    const response = await fetch(`${this.baseURL}/ml/forecast/${locationId}?hours=${hours}`, {
      method: 'POST',
    });
    if (!response.ok) {
      throw new Error(`ML Forecast Error: ${response.status}`);
    }
    return response.json();
  }

  async getMLSourceAttribution(locationId: number): Promise<MLSourceAttribution> {
    const response = await fetch(`${this.baseURL}/ml/source-attribution/${locationId}`, {
      method: 'POST',
    });
    if (!response.ok) {
      throw new Error(`ML Attribution Error: ${response.status}`);
    }
    return response.json();
  }

  async getMLMetrics(): Promise<MLMetrics> {
    return this.request<MLMetrics>('/ml/metrics');
  }

  async getMLHealth(): Promise<MLHealth> {
    return this.request<MLHealth>('/ml/health');
  }
}

// ML Types
export interface MLForecastPoint {
  hour: number;
  timestamp: string;
  aqi: number;
  category: string;
}

export interface MLForecast {
  location_id: number;
  timestamp: string;
  forecast: MLForecastPoint[];
  model_version: string;
  generated_at: string;
}

export interface MLSourceAttribution {
  location_id: number;
  timestamp: string;
  sources: {
    stubble_burning: number;
    vehicular: number;
    industrial: number;
    construction: number;
    dust: number;
  };
  confidence: number;
  model_version: string;
}

export interface MLMetrics {
  model_type: string;
  metrics: {
    mae: number;
    rmse: number;
    r2: number;
  };
  train_date: string;
  forecast_horizon: number;
  sequence_length: number;
}

export interface MLHealth {
  status: string;
  model_loaded: boolean;
  torch_available: boolean;
  service: string;
  version: string;
}

export const api = new AuraAPI();
