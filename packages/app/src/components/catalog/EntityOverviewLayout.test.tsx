import { type PropsWithChildren } from 'react';
import { render, screen } from '@testing-library/react';
import { OverviewLayout } from './EntityOverviewLayout';

// Mock @backstage/ui Grid components as simple passthrough wrappers
// so tests are stable and don't depend on Backstage Grid internals.
jest.mock('@backstage/ui', () => ({
  Grid: {
    Root: ({ children, ...props }: PropsWithChildren<object>) => (
      <div data-testid="grid-root" {...props}>
        {children}
      </div>
    ),
    Item: ({ children, ...props }: PropsWithChildren<object>) => (
      <div data-testid="grid-item" {...props}>
        {children}
      </div>
    ),
  },
}));

describe('OverviewLayout', () => {
  it('renders with mixed card types', () => {
    const cards = [
      { type: 'info' as const, element: <div>Info Card</div> },
      { type: 'content' as const, element: <div>Content Card</div> },
      { element: <div>Untyped Card</div> },
    ];

    render(<OverviewLayout cards={cards} />);

    expect(screen.getByText('Info Card')).toBeInTheDocument();
    expect(screen.getByText('Content Card')).toBeInTheDocument();
    expect(screen.getByText('Untyped Card')).toBeInTheDocument();
  });

  it('renders info cards', () => {
    const cards = [
      { type: 'info' as const, element: <div>Info A</div> },
      { type: 'info' as const, element: <div>Info B</div> },
    ];

    render(<OverviewLayout cards={cards} />);

    expect(screen.getByText('Info A')).toBeInTheDocument();
    expect(screen.getByText('Info B')).toBeInTheDocument();
  });

  it('renders content cards', () => {
    const cards = [
      { type: 'content' as const, element: <div>Content A</div> },
      { type: 'content' as const, element: <div>Content B</div> },
    ];

    render(<OverviewLayout cards={cards} />);

    expect(screen.getByText('Content A')).toBeInTheDocument();
    expect(screen.getByText('Content B')).toBeInTheDocument();
  });

  it('renders untyped cards', () => {
    const cards = [
      { element: <div>Untyped A</div> },
      { element: <div>Untyped B</div> },
    ];

    render(<OverviewLayout cards={cards} />);

    expect(screen.getByText('Untyped A')).toBeInTheDocument();
    expect(screen.getByText('Untyped B')).toBeInTheDocument();
  });

  it('does not crash with an empty cards array', () => {
    const { container } = render(<OverviewLayout cards={[]} />);

    expect(container).toBeInTheDocument();
    // Should still render the outer grid structure
    expect(screen.getAllByTestId('grid-root').length).toBeGreaterThan(0);
  });

  it('groups info and content cards into separate grid sections', () => {
    const cards = [
      { type: 'info' as const, element: <div>Info Card</div> },
      { type: 'content' as const, element: <div>Content Card</div> },
    ];

    render(<OverviewLayout cards={cards} />);

    const infoCard = screen.getByText('Info Card');
    const contentCard = screen.getByText('Content Card');

    // Info and content cards should be in different grid-item containers
    // (they are siblings under different Grid.Item > Grid.Root branches)
    const infoGridRoot = infoCard.closest('[data-testid="grid-root"]');
    const contentGridRoot = contentCard.closest('[data-testid="grid-root"]');
    expect(infoGridRoot).not.toBe(contentGridRoot);
  });

  it('does not render ungrouped section when there are no untyped cards', () => {
    const cards = [
      { type: 'info' as const, element: <div>Info Card</div> },
      { type: 'content' as const, element: <div>Content Card</div> },
    ];

    render(<OverviewLayout cards={cards} />);

    // The outer grid has exactly 1 Grid.Item child (the two-column section).
    // The ungrouped section should not be present.
    const outerRoot = screen.getAllByTestId('grid-root')[0];
    const directItems = Array.from(outerRoot.children).filter(
      child => child.getAttribute('data-testid') === 'grid-item',
    );
    expect(directItems).toHaveLength(1);
  });

  it('renders ungrouped section when untyped cards are present', () => {
    const cards = [
      { type: 'info' as const, element: <div>Info Card</div> },
      { element: <div>Untyped Card</div> },
    ];

    render(<OverviewLayout cards={cards} />);

    // The outer grid should have 2 Grid.Item children:
    // one for the two-column info/content section, one for ungrouped.
    const outerRoot = screen.getAllByTestId('grid-root')[0];
    const directItems = Array.from(outerRoot.children).filter(
      child => child.getAttribute('data-testid') === 'grid-item',
    );
    expect(directItems).toHaveLength(2);
  });

  it('preserves card element content exactly', () => {
    const cards = [
      {
        type: 'info' as const,
        element: (
          <div data-testid="custom-info">
            <span>Nested Info Content</span>
          </div>
        ),
      },
      {
        type: 'content' as const,
        element: (
          <div data-testid="custom-content">
            <span>Nested Content Content</span>
          </div>
        ),
      },
      {
        element: (
          <div data-testid="custom-untyped">
            <span>Nested Untyped Content</span>
          </div>
        ),
      },
    ];

    render(<OverviewLayout cards={cards} />);

    expect(screen.getByTestId('custom-info')).toBeInTheDocument();
    expect(screen.getByText('Nested Info Content')).toBeInTheDocument();
    expect(screen.getByTestId('custom-content')).toBeInTheDocument();
    expect(screen.getByText('Nested Content Content')).toBeInTheDocument();
    expect(screen.getByTestId('custom-untyped')).toBeInTheDocument();
    expect(screen.getByText('Nested Untyped Content')).toBeInTheDocument();
  });
});
