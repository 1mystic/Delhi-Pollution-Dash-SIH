// React hooks for data fetching with SWR
import useSWR from 'swr';
import { api } from '@/lib/api';

export function useCurrentAQI(lat: number, lon: number) {
  const { data, error, isLoading } = useSWR(
    `/aqi/now?lat=${lat}&lon=${lon}`,
    () => api.getCurrentAQI(lat, lon),
    { refreshInterval: 60000 } // Refresh every minute
  );

  return {
    data,
    isLoading,
    error
  };
}

export function useTimeSeriesData(locationId: number, days: number = 30) {
  const { data, error, isLoading } = useSWR(
    `/aqi/timeseries?location_id=${locationId}&days=${days}`,
    () => api.getTimeSeriesData(locationId, days),
    { refreshInterval: 300000 } // Refresh every 5 minutes
  );

  return {
    data,
    isLoading,
    error
  };
}

export function useMapStations() {
  const { data, error, isLoading } = useSWR(
    '/aqi/map',
    () => api.getMapStations(),
    { refreshInterval: 60000 } // Refresh every minute
  );

  return {
    data,
    isLoading,
    error
  };
}

export function useSourceContribution(locationId: number) {
  const { data, error, isLoading } = useSWR(
    `/sources/latest?location_id=${locationId}`,
    () => api.getSourceContribution(locationId),
    { refreshInterval: 300000 } // Refresh every 5 minutes
  );

  return {
    data,
    isLoading,
    error
  };
}

export function useForecast(locationId: number) {
  const { data, error, isLoading } = useSWR(
    `/forecast/72h?location_id=${locationId}`,
    () => api.get72HourForecast(locationId),
    { refreshInterval: 3600000 } // Refresh every hour
  );

  return {
    data,
    isLoading,
    error
  };
}

export function useLocations() {
  const { data, error, isLoading } = useSWR(
    '/locations',
    () => api.getLocations()
  );

  return {
    data,
    isLoading,
    error
  };
}

export function useAlerts(locationId?: number) {
  const { data, error, isLoading } = useSWR(
    locationId ? `/alerts?location_id=${locationId}` : '/alerts',
    () => api.getAlerts(locationId),
    { refreshInterval: 300000 } // Refresh every 5 minutes
  );

  return {
    data,
    isLoading,
    error
  };
}
