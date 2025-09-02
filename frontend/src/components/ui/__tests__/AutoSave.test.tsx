import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, userEvent, waitFor } from '../../../test/test-utils';
import { useAutoSave } from '../../../hooks/useAutoSave';
import { useForm } from 'react-hook-form';

// Test component for auto-save functionality
const TestAutoSaveForm = () => {
  const form = useForm({
    defaultValues: {
      name: '',
      email: '',
    },
  });

  const mockSave = vi.fn().mockResolvedValue(undefined);

  const autoSaveState = useAutoSave(form, {
    onSave: mockSave,
    delay: 100, // Short delay for testing
    enabled: true,
    showToasts: false, // Disable toasts for testing
  });

  return (
    <div>
      <form>
        <input
          {...form.register('name')}
          placeholder="Name"
          data-testid="name-input"
        />
        <input
          {...form.register('email')}
          placeholder="Email"
          data-testid="email-input"
        />
      </form>
      <div data-testid="save-status">
        {autoSaveState.isSaving ? 'Saving...' : 'Saved'}
      </div>
      <div data-testid="unsaved-changes">
        {autoSaveState.hasUnsavedChanges ? 'Unsaved' : 'Clean'}
      </div>
      <div data-testid="save-count">{autoSaveState.saveCount}</div>
      <div data-testid="last-saved">
        {autoSaveState.lastSaved
          ? autoSaveState.lastSaved.toISOString()
          : 'Never'}
      </div>
    </div>
  );
};

describe('useAutoSave Hook', () => {
  it('tracks unsaved changes correctly', async () => {
    const user = userEvent.setup();
    render(<TestAutoSaveForm />);

    const nameInput = screen.getByTestId('name-input');
    const unsavedStatus = screen.getByTestId('unsaved-changes');

    // Initially should be clean
    expect(unsavedStatus).toHaveTextContent('Clean');

    // Type something to make it dirty
    await user.type(nameInput, 'John');

    // Should show unsaved changes
    expect(unsavedStatus).toHaveTextContent('Unsaved');
  });

  it('triggers auto-save after delay', async () => {
    const user = userEvent.setup();
    render(<TestAutoSaveForm />);

    const nameInput = screen.getByTestId('name-input');
    const saveStatus = screen.getByTestId('save-status');
    const saveCount = screen.getByTestId('save-count');

    // Initially should show saved state
    expect(saveStatus).toHaveTextContent('Saved');
    expect(saveCount).toHaveTextContent('0');

    // Type something
    await user.type(nameInput, 'John');

    // Wait for auto-save to trigger
    await waitFor(
      () => {
        expect(saveCount).toHaveTextContent('1');
      },
      { timeout: 1000 }
    );

    expect(saveStatus).toHaveTextContent('Saved');
  });

  it('updates last saved timestamp', async () => {
    const user = userEvent.setup();
    render(<TestAutoSaveForm />);

    const nameInput = screen.getByTestId('name-input');
    const lastSaved = screen.getByTestId('last-saved');

    // Initially should be never
    expect(lastSaved).toHaveTextContent('Never');

    // Type something and wait for save
    await user.type(nameInput, 'John');

    await waitFor(
      () => {
        expect(lastSaved).not.toHaveTextContent('Never');
      },
      { timeout: 1000 }
    );

    // Should have a valid ISO timestamp
    const timestamp = lastSaved.textContent;
    expect(timestamp).toMatch(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z/);
  });

  it('handles multiple field changes', async () => {
    const user = userEvent.setup();
    render(<TestAutoSaveForm />);

    const nameInput = screen.getByTestId('name-input');
    const emailInput = screen.getByTestId('email-input');
    const saveCount = screen.getByTestId('save-count');

    // Type in name field
    await user.type(nameInput, 'John');

    // Wait for first save
    await waitFor(
      () => {
        expect(saveCount).toHaveTextContent('1');
      },
      { timeout: 1000 }
    );

    // Type in email field
    await user.type(emailInput, 'john@example.com');

    // Wait for second save
    await waitFor(
      () => {
        expect(saveCount).toHaveTextContent('2');
      },
      { timeout: 1000 }
    );
  });
});
