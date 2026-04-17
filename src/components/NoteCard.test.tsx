import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import NoteCard from './NoteCard';
import { TreeNode } from '../reducer/noteSlice';

// Mock CustomReactMarkdown
jest.mock('./lib/CustomReactMarkdown', () => {
  return (props: { children: React.ReactNode }) => <div data-testid="markdown">{props.children}</div>;
});

describe('NoteCard', () => {
  const mockNote: TreeNode = {
    name: 'test-note.md',
    sha: 'abc123',
    path: 'folder/test-note.md',
    content: 'This is test content',
    size: 20,
    is_dir: false,
    cached: true,
  };

  const handlers = {
    handleView: jest.fn(),
    handleEdit: jest.fn(),
    handleDelete: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render note title without .md extension', () => {
    render(<NoteCard note={mockNote} {...handlers} />);
    expect(screen.getByText('test-note')).toBeInTheDocument();
  });

  it('should render note content preview', () => {
    render(<NoteCard note={mockNote} {...handlers} />);
    expect(screen.getByText('This is test content')).toBeInTheDocument();
  });

  it('should truncate long content with ellipsis', () => {
    const longContent = 'a'.repeat(400);
    const longNote = { ...mockNote, content: longContent };
    render(<NoteCard note={longNote} {...handlers} />);
    const truncated = 'a'.repeat(300) + '...';
    expect(screen.getByText(truncated)).toBeInTheDocument();
  });

  it('should handle note with no content', () => {
    const noContentNote = { ...mockNote, content: undefined };
    render(<NoteCard note={noContentNote} {...handlers} />);
    expect(screen.getByText('test-note')).toBeInTheDocument();
  });

  it('should call handleView when VIEW button is clicked', () => {
    render(<NoteCard note={mockNote} {...handlers} />);
    fireEvent.click(screen.getByText('VIEW'));
    expect(handlers.handleView).toHaveBeenCalledWith(mockNote);
  });

  it('should call handleEdit when EDIT button is clicked', () => {
    render(<NoteCard note={mockNote} {...handlers} />);
    fireEvent.click(screen.getByText('EDIT'));
    expect(handlers.handleEdit).toHaveBeenCalledWith(mockNote);
  });

  it('should have a delete button', () => {
    render(<NoteCard note={mockNote} {...handlers} />);
    // The delete button is an IconButton - find it by its role
    const deleteButton = screen.getByTestId('DeleteIcon').closest('button');
    expect(deleteButton).toBeInTheDocument();
    fireEvent.click(deleteButton!);
    expect(handlers.handleDelete).toHaveBeenCalledWith(mockNote);
  });
});
