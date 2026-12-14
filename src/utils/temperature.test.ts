import { formatTemperature, toCelsius } from './temperature';

describe('toCelsius', () => {
  it('returns the value unchanged for metric', () => {
    expect(toCelsius(20, 'metric')).toBe(20);
  });

  it('converts Fahrenheit to Celsius', () => {
    expect(toCelsius(212, 'imperial')).toBeCloseTo(100);
  });
});

describe('formatTemperature', () => {
  it('formats and rounds Celsius temperature', () => {
    expect(formatTemperature(20.6, 'metric')).toBe('21°C');
  });

  it('formats Fahrenheit temperature', () => {
    expect(formatTemperature(100, 'imperial')).toBe('212°F');
  });
});
