import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchBar } from './SearchBar';

function renderSearchBar() {
  const user = userEvent.setup();
  const onSearch = vi.fn();

  render(<SearchBar onSearch={onSearch} />);

  return { user, onSearch };
}

describe('SearchBar', () => {
  it('calls onSearch with city and metric by default', async () => {
    const { user, onSearch } = renderSearchBar();

    await user.type(screen.getByLabelText(/city/iu), 'Warsaw{Enter}');

    expect(onSearch).toHaveBeenCalledWith('Warsaw', 'metric');
  });

  it('calls onSearch with imperial when selected', async () => {
    const { user, onSearch } = renderSearchBar();

    await user.type(screen.getByLabelText(/city/iu), 'London');
    await user.selectOptions(screen.getByLabelText(/units/iu), 'imperial');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(onSearch).toHaveBeenCalledWith('London', 'imperial');
  });

  it('shows an error when input is empty', async () => {
    const { user, onSearch } = renderSearchBar();

    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a city name');
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('shows an error when input contains only spaces', async () => {
    const { user, onSearch } = renderSearchBar();

    await user.type(screen.getByLabelText(/city/iu), '   ');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a city name');
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('trims the city before calling onSearch', async () => {
    const { user, onSearch } = renderSearchBar();

    await user.type(screen.getByLabelText(/city/iu), '  Paris  {Enter}');

    expect(onSearch).toHaveBeenCalledWith('Paris', 'metric');
  });

  it('hides the error after typing a valid city', async () => {
    const { user } = renderSearchBar();

    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(screen.getByRole('alert')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/city/iu), 'Lviv');

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
