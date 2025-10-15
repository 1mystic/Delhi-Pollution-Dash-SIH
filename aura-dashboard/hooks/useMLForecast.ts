// Custom hooks for ML forecasting and source attribution
import useSWR from 'swr'
import { api, MLForecast, MLSourceAttribution, MLMetrics, MLHealth } from '@/lib/api'

export function useMLForecast(locationId: number, hours: number = 24) {
  return useSWR(
    locationId ? [`ml-forecast-${locationId}-${hours}`] : null,
    () => api.getMLForecast(locationId, hours),
    {
      refreshInterval: 300000, // Refresh every 5 minutes
      revalidateOnFocus: false,
    }
  )
}

export function useMLSourceAttribution(locationId: number) {
  return useSWR(
    locationId ? [`ml-attribution-${locationId}`] : null,
    () => api.getMLSourceAttribution(locationId),
    {
      refreshInterval: 300000, // Refresh every 5 minutes
      revalidateOnFocus: false,
    }
  )
}

export function useMLMetrics() {
  return useSWR(
    'ml-metrics',
    () => api.getMLMetrics(),
    {
      refreshInterval: 0, // Don't auto-refresh metrics
      revalidateOnFocus: false,
    }
  )
}

export function useMLHealth() {
  return useSWR(
    'ml-health',
    () => api.getMLHealth(),
    {
      refreshInterval: 60000, // Check health every minute
      revalidateOnFocus: true,
    }
  )
}
