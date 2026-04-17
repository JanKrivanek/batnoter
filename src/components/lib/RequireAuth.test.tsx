import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import RequireAuth from './RequireAuth';
import { User } from '../../reducer/userSlice';

const mockUser: User = {
  email: 'test@example.com',
  name: 'Test User',
  location: 'Earth',
  avatar_url: 'https://example.com/avatar.png',
};

describe('RequireAuth', () => {
  it('should render children when user is authenticated', () => {
    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route path="/protected" element={
            <RequireAuth user={mockUser}>
              <div>Protected Content</div>
            </RequireAuth>
          } />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it('should redirect to login when user is null', () => {
    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route path="/protected" element={
            <RequireAuth user={null}>
              <div>Protected Content</div>
            </RequireAuth>
          } />
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });
});
