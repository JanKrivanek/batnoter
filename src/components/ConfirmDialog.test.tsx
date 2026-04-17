import { render, fireEvent } from '@testing-library/react';
import React from 'react';
import ConfirmDialog from './ConfirmDialog';

describe('ConfirmDialog', () => {
  const defaultProps = {
    open: true,
    desc: 'Are you sure?',
    onConfirm: jest.fn(),
    onClose: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders dialog title', () => {
    const { getByText } = render(<ConfirmDialog {...defaultProps} />);
    expect(getByText('Please Confirm')).toBeInTheDocument();
  });

  it('renders description text', () => {
    const { getByText } = render(<ConfirmDialog {...defaultProps} />);
    expect(getByText('Are you sure?')).toBeInTheDocument();
  });

  it('renders CANCEL and YES buttons', () => {
    const { getByText } = render(<ConfirmDialog {...defaultProps} />);
    expect(getByText('CANCEL')).toBeInTheDocument();
    expect(getByText('YES')).toBeInTheDocument();
  });

  it('calls onClose when CANCEL is clicked', () => {
    const { getByText } = render(<ConfirmDialog {...defaultProps} />);
    fireEvent.click(getByText('CANCEL'));
    expect(defaultProps.onClose).toHaveBeenCalled();
  });

  it('calls onConfirm and onClose when YES is clicked', () => {
    const { getByText } = render(<ConfirmDialog {...defaultProps} />);
    fireEvent.click(getByText('YES'));
    expect(defaultProps.onConfirm).toHaveBeenCalled();
    expect(defaultProps.onClose).toHaveBeenCalled();
  });

  it('does not render when open is false', () => {
    const { queryByText } = render(<ConfirmDialog {...defaultProps} open={false} />);
    expect(queryByText('Please Confirm')).not.toBeInTheDocument();
  });
});
