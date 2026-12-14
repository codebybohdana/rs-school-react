import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchBar } from './SearchBar';

describe('SearchBar', () => {
  it('calls onSearch with city and metric by default', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    await user.type(screen.getByLabelText(/city/iu), 'Warsaw{Enter}');

    expect(onSearch).toHaveBeenCalledWith('Warsaw', 'metric');
  });
});
