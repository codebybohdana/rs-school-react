import type { Units } from '../types/weather';

export function toCelsius(value: number, units: Units): number {
  return units === 'imperial' ? ((value - 32) * 5) / 9 : value;
}

export function formatTemperature(tempC: number, units: Units): string {
  if (units === 'imperial') {
    const tempF = (tempC * 9) / 5 + 32;

    return `${Math.round(tempF)}°F`;
  }

  return `${Math.round(tempC)}°C`;
}
