import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ConfirmDialog from './ConfirmDialog';

describe('ConfirmDialog', () => {
  const defaultProps = {
    open: true,
    desc: 'Are you sure you want to delete this?',
    onConfirm: jest.fn(),
    onClose: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render with title and description', () => {
    render(<ConfirmDialog {...defaultProps} />);
    expect(screen.getByText('Please Confirm')).toBeInTheDocument();
    expect(screen.getByText('Are you sure you want to delete this?')).toBeInTheDocument();
  });

  it('should render CANCEL and YES buttons', () => {
    render(<ConfirmDialog {...defaultProps} />);
    expect(screen.getByText('CANCEL')).toBeInTheDocument();
    expect(screen.getByText('YES')).toBeInTheDocument();
  });

  it('should call onClose when CANCEL is clicked', () => {
    render(<ConfirmDialog {...defaultProps} />);
    fireEvent.click(screen.getByText('CANCEL'));
    expect(defaultProps.onClose).toHaveBeenCalled();
  });

  it('should call onConfirm and onClose when YES is clicked', () => {
    render(<ConfirmDialog {...defaultProps} />);
    fireEvent.click(screen.getByText('YES'));
    expect(defaultProps.onConfirm).toHaveBeenCalled();
    expect(defaultProps.onClose).toHaveBeenCalled();
  });

  it('should not render when open is false', () => {
    render(<ConfirmDialog {...defaultProps} open={false} />);
    expect(screen.queryByText('Please Confirm')).not.toBeInTheDocument();
  });
});
