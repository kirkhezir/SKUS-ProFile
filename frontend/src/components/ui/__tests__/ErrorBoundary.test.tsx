import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, userEvent } from '../../../test/test-utils';
import { ErrorBoundary } from '../ErrorBoundary';

// Test component that throws an error
const ThrowError = ({ shouldThrow = false }: { shouldThrow?: boolean }) => {
  if (shouldThrow) {
    throw new Error('Test error message');
  }
  return <div>No error</div>;
};

// Test component with network error
const NetworkError = ({ shouldThrow = false }: { shouldThrow?: boolean }) => {
  if (shouldThrow) {
    const error = new Error('Network request failed');
    error.name = 'NetworkError';
    throw error;
  }
  return <div>Network request successful</div>;
};

describe('ErrorBoundary Component', () => {
  // Suppress console.error for cleaner test output
  const originalError = console.error;
  beforeEach(() => {
    console.error = vi.fn();
  });

  afterEach(() => {
    console.error = originalError;
  });

  it('renders children when there is no error', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={false} />
      </ErrorBoundary>
    );

    expect(screen.getByText('No error')).toBeInTheDocument();
  });

  it('renders error fallback when child component throws', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument();
    expect(screen.getByText(/Test error message/i)).toBeInTheDocument();
  });

  it('provides a retry button that resets the error boundary', async () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    // Should show error state
    expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument();

    const retryButton = screen.getByRole('button', { name: /try again/i });
    expect(retryButton).toBeInTheDocument();

    // Click retry button (this will try to re-render the error component)
    await userEvent.setup().click(retryButton);

    // Should still show error state since the component still throws
    expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument();
  });

  it('accepts custom fallback content', () => {
    const customFallback = (
      <div>
        <h2>Custom Error UI</h2>
        <p>Something went wrong with custom styling</p>
        <button>Custom Reset</button>
      </div>
    );

    render(
      <ErrorBoundary fallback={customFallback}>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Custom Error UI')).toBeInTheDocument();
    expect(
      screen.getByText('Something went wrong with custom styling')
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /custom reset/i })
    ).toBeInTheDocument();
  });

  it('handles different types of errors appropriately', () => {
    render(
      <ErrorBoundary>
        <NetworkError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument();
    expect(screen.getByText(/Network request failed/i)).toBeInTheDocument();

    // Should show network-specific error handling if implemented
    const errorMessage = screen.getByText(/Network request failed/i);
    expect(errorMessage).toBeInTheDocument();
  });

  it('logs errors for debugging', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    // Check that console.error was called - the exact message may vary
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it('provides error reporting capability', () => {
    const onError = vi.fn();

    render(
      <ErrorBoundary onError={onError}>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(onError).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({
        componentStack: expect.any(String),
      })
    );
  });

  it('maintains accessibility in error state', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    // Error content should be accessible
    const errorHeading = screen.getByRole('heading', { level: 2 });
    expect(errorHeading).toBeInTheDocument();

    const retryButton = screen.getByRole('button', { name: /try again/i });
    expect(retryButton).toHaveAccessibleName();
  });

  it('handles nested error boundaries correctly', () => {
    const InnerBoundary = () => (
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    render(
      <ErrorBoundary>
        <InnerBoundary />
      </ErrorBoundary>
    );

    // Inner boundary should catch the error
    expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument();
    expect(screen.getByText(/Test error message/i)).toBeInTheDocument();
  });

  it('preserves error boundary state during rerenders', () => {
    const { rerender } = render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument();

    // Rerender the boundary with same error state
    rerender(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    // Should still show error state
    expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument();
  });
});
