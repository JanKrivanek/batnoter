import {
  getTitleFromFilename,
  getFilenameFromTitle,
  getPathWithoutExt,
  getDecodedPath,
  appendPath,
  isFilePath,
  splitPath,
  getSanitizedErrorMessage,
} from './util';

describe('getTitleFromFilename', () => {
  it('removes .md extension', () => {
    expect(getTitleFromFilename('my-note.md')).toBe('my-note');
  });

  it('removes .MD extension (case insensitive)', () => {
    expect(getTitleFromFilename('README.MD')).toBe('README');
  });

  it('returns filename unchanged if no .md extension', () => {
    expect(getTitleFromFilename('image.png')).toBe('image.png');
  });

  it('handles empty string', () => {
    expect(getTitleFromFilename('')).toBe('');
  });

  it('only removes trailing .md, not mid-string', () => {
    expect(getTitleFromFilename('my.md.file.md')).toBe('my.md.file');
  });
});

describe('getFilenameFromTitle', () => {
  it('appends .md extension', () => {
    expect(getFilenameFromTitle('my-note')).toBe('my-note.md');
  });

  it('handles empty string', () => {
    expect(getFilenameFromTitle('')).toBe('.md');
  });
});

describe('getPathWithoutExt', () => {
  it('removes .md extension from path', () => {
    expect(getPathWithoutExt('folder/my-note.md')).toBe('folder/my-note');
  });

  it('handles path without .md extension', () => {
    expect(getPathWithoutExt('folder/image.png')).toBe('folder/image.png');
  });

  it('handles root-level file', () => {
    expect(getPathWithoutExt('note.md')).toBe('note');
  });
});

describe('getDecodedPath', () => {
  it('returns empty string for null', () => {
    expect(getDecodedPath(null)).toBe('');
  });

  it('returns empty string for root path /', () => {
    expect(getDecodedPath('/')).toBe('');
  });

  it('decodes URI-encoded path', () => {
    expect(getDecodedPath('folder%2Fmy%20note')).toBe('folder/my note');
  });

  it('returns plain path unchanged', () => {
    expect(getDecodedPath('folder/note')).toBe('folder/note');
  });

  it('returns empty string for empty string input', () => {
    expect(getDecodedPath('')).toBe('');
  });
});

describe('appendPath', () => {
  it('joins two paths with /', () => {
    expect(appendPath('parent', 'child')).toBe('parent/child');
  });

  it('returns path when parentPath is empty', () => {
    expect(appendPath('', 'child')).toBe('child');
  });

  it('returns parentPath when path is empty', () => {
    expect(appendPath('parent', '')).toBe('parent');
  });

  it('returns empty when both are empty', () => {
    expect(appendPath('', '')).toBe('');
  });
});

describe('isFilePath', () => {
  it('returns true for .md files', () => {
    expect(isFilePath('folder/note.md')).toBe(true);
  });

  it('returns false for directories', () => {
    expect(isFilePath('folder/subfolder')).toBe(false);
  });

  it('returns false for other extensions', () => {
    expect(isFilePath('image.png')).toBe(false);
  });
});

describe('splitPath', () => {
  it('splits a path into segments', () => {
    expect(splitPath('a/b/c')).toEqual(['a', 'b', 'c']);
  });

  it('filters out empty segments from leading slash', () => {
    expect(splitPath('/a/b')).toEqual(['a', 'b']);
  });

  it('filters out empty segments from trailing slash', () => {
    expect(splitPath('a/b/')).toEqual(['a', 'b']);
  });

  it('returns empty array for empty string', () => {
    expect(splitPath('')).toEqual([]);
  });

  it('returns single element for simple path', () => {
    expect(splitPath('note.md')).toEqual(['note.md']);
  });
});

describe('getSanitizedErrorMessage', () => {
  it('returns error message for known backend error code', () => {
    expect(getSanitizedErrorMessage({
      code: 'internal_server_error',
      message: 'Database connection failed'
    })).toBe('Database connection failed');
  });

  it('returns error message for validation_failed code', () => {
    expect(getSanitizedErrorMessage({
      code: 'validation_failed',
      message: 'Title is required'
    })).toBe('Title is required');
  });

  it('returns generic message for unknown error code', () => {
    expect(getSanitizedErrorMessage({
      code: 'some_unknown_code',
      message: 'Some detailed error'
    })).toBe('Something went wrong. Please try again!');
  });

  it('returns generic message when code is undefined', () => {
    expect(getSanitizedErrorMessage({
      message: 'Some error'
    })).toBe('Something went wrong. Please try again!');
  });

  it('returns generic message when message is undefined', () => {
    expect(getSanitizedErrorMessage({
      code: 'internal_server_error'
    })).toBe('Something went wrong. Please try again!');
  });

  it('returns generic message for empty error object', () => {
    expect(getSanitizedErrorMessage({})).toBe('Something went wrong. Please try again!');
  });
});
