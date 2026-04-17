import { render } from '@testing-library/react';
import React from 'react';
import RequireAuth from './RequireAuth';

// Mock react-router-dom Navigate to avoid hanging
jest.mock('react-router-dom', () => ({
  Navigate: ({ to }: { to: string }) => <div data-testid="navigate" data-to={to} />,
}));

describe('RequireAuth', () => {
  it('renders children when user is provided', () => {
    const user = { email: 'a@b.com', name: 'Test', location: '', avatar_url: '' };
    const { getByText } = render(
      <RequireAuth user={user}>
        <div>Protected Content</div>
      </RequireAuth>
    );
    expect(getByText('Protected Content')).toBeInTheDocument();
  });

  it('renders Navigate to /login when user is null', () => {
    const { getByTestId, queryByText } = render(
      <RequireAuth user={null}>
        <div>Protected Content</div>
      </RequireAuth>
    );
    expect(queryByText('Protected Content')).not.toBeInTheDocument();
    const nav = getByTestId('navigate');
    expect(nav).toHaveAttribute('data-to', '/login');
  });
});
