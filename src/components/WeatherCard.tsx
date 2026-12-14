import type { SearchResult } from '../types/weather';
import { formatTemperature } from '../utils/temperature';

interface WeatherCardProps {
  result: SearchResult;
}

export function WeatherCard({ result }: WeatherCardProps) {
  return (
    <article aria-label={`Weather in ${result.name}`}>
      <h2>{result.name}</h2>

      <p>{formatTemperature(result.weather.tempC, result.units)}</p>

      <p>Weather code: {result.weather.code}</p>
    </article>
  );
}
