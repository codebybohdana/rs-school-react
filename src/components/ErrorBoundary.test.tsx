import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorBoundary } from './ErrorBoundary';
import { ErrorTrigger } from './ErrorTrigger';

afterEach(() => {
  vi.restoreAllMocks();
});

function renderErrorTrigger() {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

  const user = userEvent.setup();

  render(
    <ErrorBoundary>
      <ErrorTrigger />
    </ErrorBoundary>,
  );

  return { user, consoleError };
}

describe('ErrorBoundary rendering', () => {
  it('renders children when there is no error', () => {
    render(
      <ErrorBoundary>
        <p>Child content</p>
      </ErrorBoundary>,
    );

    expect(screen.getByText('Child content')).toBeInTheDocument();
  });

  it('displays fallback when a child throws', async () => {
    const { user } = renderErrorTrigger();

    await user.click(
      screen.getByRole('button', {
        name: 'Test Error Boundary',
      }),
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
  });
});

describe('ErrorBoundary logging and recovery', () => {
  it('logs the caught error', async () => {
    const { user, consoleError } = renderErrorTrigger();

    await user.click(
      screen.getByRole('button', {
        name: 'Test Error Boundary',
      }),
    );

    expect(consoleError).toHaveBeenCalledWith(
      'Error Boundary caught an error:',
      expect.any(Error),
      expect.anything(),
    );
  });

  it('recovers when the user clicks Try again', async () => {
    const { user } = renderErrorTrigger();

    await user.click(
      screen.getByRole('button', {
        name: 'Test Error Boundary',
      }),
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Try again',
      }),
    );

    expect(
      screen.getByRole('button', {
        name: 'Test Error Boundary',
      }),
    ).toBeInTheDocument();

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
