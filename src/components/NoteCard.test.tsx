import { render, fireEvent } from '@testing-library/react';
import React from 'react';
import NoteCard from './NoteCard';
import { TreeNode } from '../reducer/noteSlice';

// Mock CustomReactMarkdown to avoid react-markdown issues in tests
jest.mock('./lib/CustomReactMarkdown', () => {
  return ({ children }: { children: React.ReactNode }) => <div data-testid="markdown">{children}</div>;
});

describe('NoteCard', () => {
  const mockNote: TreeNode = {
    name: 'test-note.md',
    path: 'folder/test-note.md',
    sha: 'abc123',
    content: 'Hello world content',
    is_dir: false,
    cached: true,
  };

  const defaultProps = {
    note: mockNote,
    handleView: jest.fn(),
    handleEdit: jest.fn(),
    handleDelete: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders note title without .md extension', () => {
    const { getByText } = render(<NoteCard {...defaultProps} />);
    expect(getByText('test-note')).toBeInTheDocument();
  });

  it('renders VIEW and EDIT buttons', () => {
    const { getByText } = render(<NoteCard {...defaultProps} />);
    expect(getByText('VIEW')).toBeInTheDocument();
    expect(getByText('EDIT')).toBeInTheDocument();
  });

  it('calls handleView when VIEW is clicked', () => {
    const { getByText } = render(<NoteCard {...defaultProps} />);
    fireEvent.click(getByText('VIEW'));
    expect(defaultProps.handleView).toHaveBeenCalledWith(mockNote);
  });

  it('calls handleEdit when EDIT is clicked', () => {
    const { getByText } = render(<NoteCard {...defaultProps} />);
    fireEvent.click(getByText('EDIT'));
    expect(defaultProps.handleEdit).toHaveBeenCalledWith(mockNote);
  });

  it('calls handleDelete when delete icon is clicked', () => {
    const { container } = render(<NoteCard {...defaultProps} />);
    const deleteButton = container.querySelector('button[aria-label]') || container.querySelectorAll('button')[0];
    // The delete button is the first IconButton in the card header
    const buttons = container.querySelectorAll('button');
    // Find the delete button (first button, which is the IconButton in CardHeader)
    fireEvent.click(buttons[0]);
    expect(defaultProps.handleDelete).toHaveBeenCalledWith(mockNote);
  });

  it('truncates long content with ellipsis', () => {
    const longContent = 'a'.repeat(400);
    const noteWithLongContent = { ...mockNote, content: longContent };
    const { getByTestId } = render(<NoteCard {...defaultProps} note={noteWithLongContent} />);
    const markdown = getByTestId('markdown');
    expect(markdown.textContent!.length).toBeLessThan(400);
    expect(markdown.textContent).toContain('...');
  });

  it('does not add ellipsis for short content', () => {
    const { getByTestId } = render(<NoteCard {...defaultProps} />);
    const markdown = getByTestId('markdown');
    expect(markdown.textContent).not.toContain('...');
  });

  it('handles note with no content', () => {
    const noteNoContent = { ...mockNote, content: undefined };
    const { getByTestId } = render(<NoteCard {...defaultProps} note={noteNoContent} />);
    const markdown = getByTestId('markdown');
    expect(markdown.textContent).toBe('');
  });
});
