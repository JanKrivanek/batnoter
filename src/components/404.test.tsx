import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ErrorPage from './404';

// Mock the image import
jest.mock('../assets/404.png', () => 'test-404-image.png');

describe('ErrorPage', () => {
  it('should render the error heading', () => {
    render(
      <MemoryRouter>
        <ErrorPage />
      </MemoryRouter>
    );
    expect(screen.getByText('Whooops!')).toBeInTheDocument();
  });

  it('should render the error description', () => {
    render(
      <MemoryRouter>
        <ErrorPage />
      </MemoryRouter>
    );
    expect(screen.getByText('Sorry, the Page you are looking for does not exist.')).toBeInTheDocument();
  });

  it('should render the go home button', () => {
    render(
      <MemoryRouter>
        <ErrorPage />
      </MemoryRouter>
    );
    expect(screen.getByText('Go back to Home')).toBeInTheDocument();
  });

  it('should render the 404 image', () => {
    render(
      <MemoryRouter>
        <ErrorPage />
      </MemoryRouter>
    );
    const img = screen.getByAltText('404');
    expect(img).toBeInTheDocument();
  });
});
