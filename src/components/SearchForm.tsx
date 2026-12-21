import { useState, type FormEvent } from 'react';

interface SearchFormProps {
  initialValue: string;
  onSearch: (value: string) => void;
}

// The parent renders this with `key={search}`: when the URL search changes (Back, Forward,
// direct link), React mounts a fresh form, so `initialValue` is read again.
export function SearchForm({ initialValue, onSearch }: SearchFormProps) {
  const [value, setValue] = useState(initialValue);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(value.trim());
  };

  return (
    <search>
      <form className="search-form" onSubmit={handleSubmit}>
        <label htmlFor="search">Search by name</label>
        <input
          id="search"
          type="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        <button type="submit">Search</button>
      </form>
    </search>
  );
}
