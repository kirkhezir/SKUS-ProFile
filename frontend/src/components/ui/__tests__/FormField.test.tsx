import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, userEvent, waitFor } from '../../../test/test-utils';
import { useForm } from 'react-hook-form';
import { FormField } from '../FormFields';

interface TestFormFieldProps {
  type?: string;
  label?: string;
  required?: boolean;
  placeholder?: string;
  helpText?: string;
  disabled?: boolean;
  validate?: (value: unknown) => string | boolean;
}

interface TestFormData {
  testField: string;
}

// Test component wrapper for FormField
const TestFormField = (props: TestFormFieldProps) => {
  const form = useForm<TestFormData>({
    defaultValues: {
      testField: '',
    },
  });

  return (
    <form>
      <FormField<TestFormData>
        name="testField"
        control={form.control}
        label="Test Field"
        {...props}
      />
    </form>
  );
};

describe('FormField Component', () => {
  it('renders with label', () => {
    render(<TestFormField />);

    const label = screen.getByText('Test Field');
    expect(label).toBeInTheDocument();

    const input = screen.getByRole('textbox');
    expect(input).toBeInTheDocument();
  });

  it('shows required indicator when required', () => {
    render(<TestFormField required />);

    const label = screen.getByText('Test Field');
    expect(label).toBeInTheDocument();
    // Check that the label has the required after pseudo-element class
    expect(label).toHaveClass("after:content-['*']");
    expect(label).toHaveClass('after:text-red-500');
  });
  it('displays help text', () => {
    render(<TestFormField helpText="This is help text" />);

    const helpText = screen.getByText('This is help text');
    expect(helpText).toBeInTheDocument();
    expect(helpText).toHaveClass('text-gray-500');
  });

  it('handles disabled state', () => {
    render(<TestFormField disabled />);

    const input = screen.getByRole('textbox');
    expect(input).toBeDisabled();
  });

  it('handles different input types', () => {
    const { rerender } = render(<TestFormField type="email" />);

    let input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('type', 'email');

    rerender(<TestFormField type="password" />);
    input = screen.getByLabelText('Test Field');
    expect(input).toHaveAttribute('type', 'password');
  });

  it('handles user input', async () => {
    const user = userEvent.setup();
    render(<TestFormField />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'Hello World');

    expect(input).toHaveValue('Hello World');
  });

  it('integrates with React Hook Form validation', async () => {
    interface EmailFormData {
      email: string;
    }

    const TestFormWithValidation = () => {
      const form = useForm<EmailFormData>({
        defaultValues: {
          email: '',
        },
      });

      return (
        <form>
          <FormField<EmailFormData>
            name="email"
            control={form.control}
            label="Email"
            type="email"
            validate={value => {
              if (!value) return 'Email is required';
              if (typeof value === 'string' && !/\S+@\S+\.\S+/.test(value))
                return 'Invalid email format';
              return true;
            }}
          />
          <button type="submit" onClick={form.handleSubmit(() => {})}>
            Submit
          </button>
        </form>
      );
    };

    const user = userEvent.setup();
    render(<TestFormWithValidation />);

    const input = screen.getByRole('textbox');
    const submitButton = screen.getByRole('button', { name: /submit/i });

    // Test required validation
    await user.click(submitButton);
    await waitFor(() => {
      expect(screen.getByText('Email is required')).toBeInTheDocument();
    });

    // Test invalid email validation
    await user.type(input, 'invalid-email');
    await user.click(submitButton);
    await waitFor(() => {
      expect(screen.getByText('Invalid email format')).toBeInTheDocument();
    });

    // Test valid email
    await user.clear(input);
    await user.type(input, 'test@example.com');
    await user.click(submitButton);
    await waitFor(() => {
      expect(screen.queryByText('Email is required')).not.toBeInTheDocument();
      expect(
        screen.queryByText('Invalid email format')
      ).not.toBeInTheDocument();
    });
  });
});
