import { useState, type ChangeEvent, type SubmitEvent } from 'react';
import type { Units } from '../types/weather';
import styles from './SearchBar.module.css';

interface SearchBarProps {
  onSearch: (city: string, units: Units) => void;
}

function isUnits(value: string): value is Units {
  return value === 'metric' || value === 'imperial';
}

export function SearchBar({ onSearch }: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [error, setError] = useState<string | null>(null);

  function handleCityChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;

    setCity(value);

    if (value.trim()) {
      setError(null);
    }
  }

  function handleUnitsChange(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value;

    if (isUnits(value)) {
      setUnits(value);
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = city.trim();

    if (!trimmed) {
      setError('Please enter a city name');
      return;
    }

    setError(null);
    onSearch(trimmed, units);
  }

  return (
    <form className={styles['form']} onSubmit={handleSubmit}>
      <label htmlFor="city">City</label>

      <input
        id="city"
        type="text"
        value={city}
        onChange={handleCityChange}
        placeholder="Enter city name"
      />

      <label htmlFor="units">Units</label>

      <select id="units" value={units} onChange={handleUnitsChange}>
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>

      <button type="submit">Search</button>

      {error && <p role="alert">{error}</p>}
    </form>
  );
}
