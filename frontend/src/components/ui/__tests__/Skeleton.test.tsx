import { describe, it, expect } from 'vitest';
import { render } from '../../../test/test-utils';
import { Skeleton } from '../Skeleton';

describe('Skeleton Component', () => {
  it('renders with default props', () => {
    render(<Skeleton />);

    const skeleton = document.querySelector('.bg-gray-200.animate-pulse');
    expect(skeleton).toBeInTheDocument();
    expect(skeleton).toHaveClass('animate-pulse', 'bg-gray-200');
  });

  it('applies custom className', () => {
    render(<Skeleton className="custom-class" />);

    const skeleton = document.querySelector('.custom-class');
    expect(skeleton).toHaveClass('custom-class');
  });

  it('applies width and height props', () => {
    render(<Skeleton width="200px" height="100px" />);

    const skeleton = document.querySelector('.bg-gray-200');
    expect(skeleton).toHaveStyle({ width: '200px', height: '100px' });
  });

  it('renders as circle when circle prop is true', () => {
    render(<Skeleton circle />);

    const skeleton = document.querySelector('.bg-gray-200');
    expect(skeleton).toHaveClass('rounded-full');
  });

  it('disables animation when animate is false', () => {
    render(<Skeleton animate={false} />);

    const skeleton = document.querySelector('.bg-gray-200');
    expect(skeleton).not.toHaveClass('animate-pulse');
  });

  it('renders multiple lines when lines prop is specified', () => {
    render(<Skeleton lines={3} />);

    const container = document.querySelector('.space-y-2');
    expect(container).toBeInTheDocument();
    // Count skeleton elements within this specific container
    const skeletonElements = container?.querySelectorAll('div.bg-gray-200');
    expect(skeletonElements).toHaveLength(3);
  });

  it('supports common preset configurations', () => {
    // Avatar skeleton
    render(
      <Skeleton circle width="48px" height="48px" className="avatar-skeleton" />
    );

    const avatarSkeleton = document.querySelector('.avatar-skeleton');
    expect(avatarSkeleton).toHaveClass('rounded-full');
    expect(avatarSkeleton).toHaveClass('h-12'); // 48px maps to h-12 Tailwind class
    expect(avatarSkeleton).toHaveStyle({ width: '48px' }); // width uses inline style
  });

  it('can be used for complex loading states', () => {
    render(
      <div className="card">
        <Skeleton width="100%" height="200px" className="mb-4 image-skeleton" />
        <Skeleton width="75%" height="24px" className="mb-2 title-skeleton" />
        <Skeleton lines={2} className="content-skeleton" />
      </div>
    );

    expect(document.querySelector('.image-skeleton')).toBeInTheDocument();
    expect(document.querySelector('.title-skeleton')).toBeInTheDocument();
    expect(document.querySelector('.content-skeleton')).toBeInTheDocument();
  });
});
