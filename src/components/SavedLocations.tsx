import type { SavedLocation, WeatherData } from '../types/weather';
import { SavedLocationItem } from './SavedLocationItem';
import styles from './SavedLocations.module.css';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefresh: (id: string) => void;
  onRefreshSuccess: (id: string, weather: WeatherData) => void;
  onRefreshError: (id: string, error: string) => void;
}

export function SavedLocations({
  locations,
  onRemove,
  onRefresh,
  onRefreshSuccess,
  onRefreshError,
}: SavedLocationsProps) {
  return (
    <section className={styles['section']} aria-label="Saved locations">
      <h2>Saved Locations</h2>

      {locations.length === 0 ? (
        <p className={styles['empty']}>No saved locations yet.</p>
      ) : (
        <ul className={styles['list']}>
          {locations.map((location) => (
            <SavedLocationItem
              key={location.id}
              location={location}
              onRemove={onRemove}
              onRefresh={onRefresh}
              onRefreshSuccess={onRefreshSuccess}
              onRefreshError={onRefreshError}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
