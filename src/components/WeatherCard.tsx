import type { SearchResult } from '../types/weather';
import { formatTemperature } from '../utils/temperature';
import styles from './WeatherCard.module.css';

interface WeatherCardProps {
  result: SearchResult;
  onSave: (result: SearchResult) => void;
}

export function WeatherCard({ result, onSave }: WeatherCardProps) {
  return (
    <article className={styles['card']} aria-label={`Weather in ${result.name}`}>
      <h2>{result.name}</h2>

      <p>{formatTemperature(result.weather.tempC, result.units)}</p>

      <p>Weather code: {result.weather.code}</p>

      <button type="button" onClick={() => onSave(result)}>
        Save
      </button>
    </article>
  );
}
