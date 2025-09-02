import { describe, it, expect } from 'vitest';
import { render, screen } from '../../../test/test-utils';
import { ProgressIndicator } from '../Progress';

describe('ProgressIndicator Component', () => {
  it('renders with default props', () => {
    render(<ProgressIndicator value={50} />);

    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toBeInTheDocument();
    expect(progressBar).toHaveAttribute('aria-label', 'Progress: 50%');
    expect(progressBar).toHaveClass(
      'w-full',
      'rounded-full',
      'overflow-hidden'
    );
  });

  it('displays correct progress percentage', () => {
    render(<ProgressIndicator value={75} />);

    const progressBar = screen.getByRole('progressbar');
    const progressFill = progressBar.querySelector('div > div');

    expect(progressFill).toHaveClass('w-3/4');
  });

  it('handles edge values correctly', () => {
    const { rerender } = render(<ProgressIndicator value={0} />);

    let progressBar = screen.getByRole('progressbar');
    let progressFill = progressBar.querySelector('div > div');

    expect(progressBar).toHaveAttribute('aria-label', 'Progress: 0%');
    expect(progressFill).toHaveClass('w-0');

    rerender(<ProgressIndicator value={100} />);
    progressBar = screen.getByRole('progressbar');
    progressFill = progressBar.querySelector('div > div');

    expect(progressBar).toHaveAttribute('aria-label', 'Progress: 100%');
    expect(progressFill).toHaveClass('w-full');
  });

  it('applies different sizes', () => {
    const { rerender } = render(<ProgressIndicator value={50} size="sm" />);

    let progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveClass('h-2');

    rerender(<ProgressIndicator value={50} size="lg" />);
    progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveClass('h-4');
  });

  it('supports different color variants', () => {
    const { rerender } = render(
      <ProgressIndicator value={50} variant="error" />
    );

    let progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveClass('bg-red-100');
    let progressFill = progressBar.querySelector('div > div');
    expect(progressFill).toHaveClass('bg-red-600');

    rerender(<ProgressIndicator value={50} variant="success" />);
    progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveClass('bg-green-100');
    progressFill = progressBar.querySelector('div > div');
    expect(progressFill).toHaveClass('bg-green-600');
  });

  it('handles values outside 0-100 range gracefully', () => {
    const { rerender } = render(<ProgressIndicator value={-10} />);

    let progressBar = screen.getByRole('progressbar');
    let progressFill = progressBar.querySelector('div > div');

    // Should clamp to 0
    expect(progressFill).toHaveClass('w-0');

    rerender(<ProgressIndicator value={150} />);
    progressBar = screen.getByRole('progressbar');
    progressFill = progressBar.querySelector('div > div');

    // Should clamp to 100
    expect(progressFill).toHaveClass('w-full');
  });

  it('supports accessibility features', () => {
    render(<ProgressIndicator value={75} label="Upload progress" />);

    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-label', 'Upload progress');
  });

  it('shows label when showLabel is true', () => {
    render(
      <ProgressIndicator value={60} showLabel label="File upload progress" />
    );

    const progressLabel = screen.getByText('File upload progress');
    const percentageText = screen.getByText('60%');

    expect(progressLabel).toBeInTheDocument();
    expect(percentageText).toBeInTheDocument();
  });

  it('animates when animated prop is true', () => {
    const { rerender } = render(<ProgressIndicator value={25} animated />);

    let progressFill = screen
      .getByRole('progressbar')
      .querySelector('div > div');
    expect(progressFill).toHaveClass('w-1/4');

    rerender(<ProgressIndicator value={75} animated />);
    progressFill = screen.getByRole('progressbar').querySelector('div > div');
    expect(progressFill).toHaveClass('w-3/4');

    // Should have transition class for smooth animation
    expect(progressFill).toHaveClass('transition-transform');
  });
});
