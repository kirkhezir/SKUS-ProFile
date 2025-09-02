import { describe, it, expect } from 'vitest';
import { render, screen, userEvent } from '../../../test/test-utils';
import { ToastProvider } from '../Toast';
import { useToast } from '../../../hooks/useToast';

// Test component to trigger toasts
const ToastTrigger = () => {
  const { addToast } = useToast();

  return (
    <div>
      <button
        onClick={() =>
          addToast({
            title: 'Test Title',
            message: 'Test Description',
            type: 'success',
          })
        }
        data-testid="success-trigger"
      >
        Success Toast
      </button>
      <button
        onClick={() =>
          addToast({
            title: 'Warning Title',
            message: 'Warning message',
            type: 'warning',
          })
        }
        data-testid="warning-trigger"
      >
        Warning Toast
      </button>
    </div>
  );
};

describe('Toast Component', () => {
  it('renders toast with title and message', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>
    );

    const successButton = screen.getByTestId('success-trigger');
    await user.click(successButton);

    expect(screen.getByText('Test Title')).toBeInTheDocument();
    expect(screen.getByText('Test Description')).toBeInTheDocument();
  });

  it('supports different toast types', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>
    );

    await user.click(screen.getByTestId('warning-trigger'));

    expect(screen.getByText('Warning Title')).toBeInTheDocument();
    expect(screen.getByText('Warning message')).toBeInTheDocument();
  });

  it('displays toast notifications', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>
    );

    await user.click(screen.getByTestId('success-trigger'));

    expect(screen.getByText('Test Title')).toBeInTheDocument();
  });
});
