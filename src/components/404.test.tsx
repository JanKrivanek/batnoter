import { render, fireEvent } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import ErrorPage from './404';

// Mock the image import
jest.mock('../assets/404.png', () => 'mock-404-image.png');

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('ErrorPage (404)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders Whooops! heading', () => {
    const { getByText } = render(
      <MemoryRouter>
        <ErrorPage />
      </MemoryRouter>
    );
    expect(getByText('Whooops!')).toBeInTheDocument();
  });

  it('renders error description', () => {
    const { getByText } = render(
      <MemoryRouter>
        <ErrorPage />
      </MemoryRouter>
    );
    expect(getByText('Sorry, the Page you are looking for does not exist.')).toBeInTheDocument();
  });

  it('renders Go back to Home button', () => {
    const { getByText } = render(
      <MemoryRouter>
        <ErrorPage />
      </MemoryRouter>
    );
    expect(getByText('Go back to Home')).toBeInTheDocument();
  });

  it('navigates to / when button is clicked', () => {
    const { getByText } = render(
      <MemoryRouter>
        <ErrorPage />
      </MemoryRouter>
    );
    fireEvent.click(getByText('Go back to Home'));
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('renders 404 image', () => {
    const { getByAltText } = render(
      <MemoryRouter>
        <ErrorPage />
      </MemoryRouter>
    );
    expect(getByAltText('404')).toBeInTheDocument();
  });
});
