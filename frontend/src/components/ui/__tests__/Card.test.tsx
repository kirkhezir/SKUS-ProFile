import { describe, it, expect } from 'vitest';
import { render, screen } from '../../../test/test-utils';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../Card';

describe('Card Component', () => {
  it('renders basic card correctly', () => {
    render(
      <Card>
        <CardContent>Test content</CardContent>
      </Card>
    );

    const card = screen.getByText('Test content').parentElement;
    expect(card).toBeInTheDocument();
    expect(card).toHaveClass('bg-white', 'rounded-xl', 'border');
  });

  it('renders card with all sections', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Test Title</CardTitle>
        </CardHeader>
        <CardContent>Test content</CardContent>
        <CardFooter>Test footer</CardFooter>
      </Card>
    );

    expect(screen.getByText('Test Title')).toBeInTheDocument();
    expect(screen.getByText('Test content')).toBeInTheDocument();
    expect(screen.getByText('Test footer')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(
      <Card className="custom-card">
        <CardContent>Content</CardContent>
      </Card>
    );

    const card = screen.getByText('Content').closest('.custom-card');
    expect(card).toBeInTheDocument();
  });

  it('renders with proper semantic structure', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Accessible Title</CardTitle>
        </CardHeader>
        <CardContent>Accessible content</CardContent>
      </Card>
    );

    const title = screen.getByRole('heading', { level: 3 });
    expect(title).toHaveTextContent('Accessible Title');
  });
});
