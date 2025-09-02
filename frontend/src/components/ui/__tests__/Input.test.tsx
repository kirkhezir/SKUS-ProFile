import { describe, it, expect } from 'vitest';
import { render, screen } from '../../../test/test-utils';
import { Input } from '../Input';

describe('Input Component', () => {
  it('renders with default props', () => {
    render(<Input placeholder="Test input" />);

    const input = screen.getByPlaceholderText('Test input');
    expect(input).toBeInTheDocument();
    expect(input).toHaveClass('input-base');
    expect(input).toHaveClass('border-border-primary');
    expect(input).toHaveClass('bg-surface-primary');
  });

  it('handles different types', () => {
    const { rerender } = render(<Input type="email" placeholder="Email" />);

    let input = screen.getByPlaceholderText('Email');
    expect(input).toHaveAttribute('type', 'email');

    rerender(<Input type="password" placeholder="Password" />);
    input = screen.getByPlaceholderText('Password');
    expect(input).toHaveAttribute('type', 'password');
  });

  it('handles disabled state', () => {
    render(<Input disabled placeholder="Disabled input" />);

    const input = screen.getByPlaceholderText('Disabled input');
    expect(input).toBeDisabled();
    expect(input).toHaveClass('cursor-not-allowed', 'opacity-50');
  });

  it('shows error state', () => {
    render(<Input error="This field is required" placeholder="Error input" />);

    const input = screen.getByPlaceholderText('Error input');
    expect(input).toHaveClass('border-border-error');

    const errorText = screen.getByText('This field is required');
    expect(errorText).toBeInTheDocument();
    expect(errorText).toHaveClass('text-semantic-error');
  });

  it('renders with label', () => {
    render(<Input label="Email Address" placeholder="Enter email" />);

    const label = screen.getByLabelText('Email Address');
    expect(label).toBeInTheDocument();

    const labelElement = screen.getByText('Email Address');
    expect(labelElement).toBeInTheDocument();
  });

  it('renders with help text', () => {
    render(
      <Input helperText="We'll never share your email" placeholder="Email" />
    );

    const helpText = screen.getByText("We'll never share your email");
    expect(helpText).toBeInTheDocument();
    expect(helpText).toHaveClass('text-secondary');
  });

  it('handles required state', () => {
    render(<Input required label="Required Field" placeholder="Required" />);

    const input = screen.getByPlaceholderText('Required');
    expect(input).toBeRequired();

    // Check that label is shown with required field
    const label = screen.getByText('Required Field');
    expect(label).toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(<Input className="custom-input" placeholder="Custom" />);

    const input = screen.getByPlaceholderText('Custom');
    expect(input).toHaveClass('custom-input');
  });
});
