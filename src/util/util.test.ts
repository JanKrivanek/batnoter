import {
  getTitleFromFilename,
  getFilenameFromTitle,
  getPathWithoutExt,
  getDecodedPath,
  appendPath,
  isFilePath,
  splitPath,
  getSanitizedErrorMessage,
  URL_REPO,
  URL_FAQ,
  URL_ISSUES,
  URL_TWITTER_HANDLE,
  URL_GITHUB,
  URL_SPONSOR,
} from './util';

describe('util', () => {
  describe('constants', () => {
    it('should have correct URL values', () => {
      expect(URL_REPO).toBe('https://github.com/batnoter/batnoter');
      expect(URL_FAQ).toBe('https://github.com/batnoter/batnoter/wiki/FAQ');
      expect(URL_ISSUES).toBe('https://github.com/batnoter/batnoter/issues');
      expect(URL_TWITTER_HANDLE).toBe('https://twitter.com/batnoter');
      expect(URL_GITHUB).toBe(URL_REPO);
      expect(URL_SPONSOR).toBe('https://github.com/sponsors/vivekweb2013');
    });
  });

  describe('getTitleFromFilename', () => {
    it('should remove .md extension', () => {
      expect(getTitleFromFilename('my-note.md')).toBe('my-note');
    });

    it('should remove .MD extension (case insensitive)', () => {
      expect(getTitleFromFilename('my-note.MD')).toBe('my-note');
    });

    it('should return filename unchanged if no .md extension', () => {
      expect(getTitleFromFilename('my-note.txt')).toBe('my-note.txt');
    });

    it('should handle filename that is just .md', () => {
      expect(getTitleFromFilename('.md')).toBe('');
    });

    it('should only remove trailing .md', () => {
      expect(getTitleFromFilename('my.md.note.md')).toBe('my.md.note');
    });

    it('should handle empty string', () => {
      expect(getTitleFromFilename('')).toBe('');
    });
  });

  describe('getFilenameFromTitle', () => {
    it('should append .md extension', () => {
      expect(getFilenameFromTitle('my-note')).toBe('my-note.md');
    });

    it('should append .md even if title already has .md', () => {
      expect(getFilenameFromTitle('my-note.md')).toBe('my-note.md.md');
    });

    it('should handle empty title', () => {
      expect(getFilenameFromTitle('')).toBe('.md');
    });
  });

  describe('getPathWithoutExt', () => {
    it('should remove .md extension from path', () => {
      expect(getPathWithoutExt('folder/my-note.md')).toBe('folder/my-note');
    });

    it('should handle path without .md extension', () => {
      expect(getPathWithoutExt('folder/my-note')).toBe('folder/my-note');
    });

    it('should handle deeply nested paths', () => {
      expect(getPathWithoutExt('a/b/c/note.md')).toBe('a/b/c/note');
    });

    it('should only remove trailing .md', () => {
      expect(getPathWithoutExt('a.md/b.md')).toBe('a.md/b');
    });
  });

  describe('getDecodedPath', () => {
    it('should return empty string for null', () => {
      expect(getDecodedPath(null)).toBe('');
    });

    it('should return empty string for "/"', () => {
      expect(getDecodedPath('/')).toBe('');
    });

    it('should decode URI components', () => {
      expect(getDecodedPath('hello%20world')).toBe('hello world');
    });

    it('should return empty string for empty string', () => {
      expect(getDecodedPath('')).toBe('');
    });

    it('should handle normal path', () => {
      expect(getDecodedPath('folder/note')).toBe('folder/note');
    });

    it('should decode special characters', () => {
      expect(getDecodedPath('my%2Fnote')).toBe('my/note');
    });
  });

  describe('appendPath', () => {
    it('should join parent and child paths', () => {
      expect(appendPath('folder', 'note')).toBe('folder/note');
    });

    it('should return child if parent is empty', () => {
      expect(appendPath('', 'note')).toBe('note');
    });

    it('should return parent if child is empty', () => {
      expect(appendPath('folder', '')).toBe('folder');
    });

    it('should handle both empty', () => {
      expect(appendPath('', '')).toBe('');
    });

    it('should handle nested paths', () => {
      expect(appendPath('a/b', 'c/d')).toBe('a/b/c/d');
    });
  });

  describe('isFilePath', () => {
    it('should return true for .md files', () => {
      expect(isFilePath('note.md')).toBe(true);
    });

    it('should return true for nested .md files', () => {
      expect(isFilePath('folder/note.md')).toBe(true);
    });

    it('should return false for directories', () => {
      expect(isFilePath('folder')).toBe(false);
    });

    it('should return false for non-md files', () => {
      expect(isFilePath('note.txt')).toBe(false);
    });

    it('should return false for empty string', () => {
      expect(isFilePath('')).toBe(false);
    });

    it('should be case sensitive', () => {
      expect(isFilePath('note.MD')).toBe(false);
    });
  });

  describe('splitPath', () => {
    it('should split path into segments', () => {
      expect(splitPath('a/b/c')).toEqual(['a', 'b', 'c']);
    });

    it('should handle single segment', () => {
      expect(splitPath('note')).toEqual(['note']);
    });

    it('should filter out empty segments', () => {
      expect(splitPath('/a//b/c/')).toEqual(['a', 'b', 'c']);
    });

    it('should return empty array for empty string', () => {
      expect(splitPath('')).toEqual([]);
    });

    it('should return empty array for just slashes', () => {
      expect(splitPath('///')).toEqual([]);
    });
  });

  describe('getSanitizedErrorMessage', () => {
    it('should return error message for internal_server_error code', () => {
      const error = { code: 'internal_server_error', message: 'DB connection failed' };
      expect(getSanitizedErrorMessage(error)).toBe('DB connection failed');
    });

    it('should return error message for validation_failed code', () => {
      const error = { code: 'validation_failed', message: 'Invalid input' };
      expect(getSanitizedErrorMessage(error)).toBe('Invalid input');
    });

    it('should return unknown error for unrecognized error codes', () => {
      const error = { code: 'some_other_error', message: 'Some message' };
      expect(getSanitizedErrorMessage(error)).toBe('Something went wrong. Please try again!');
    });

    it('should return unknown error when code is missing', () => {
      const error = { message: 'Some message' };
      expect(getSanitizedErrorMessage(error)).toBe('Something went wrong. Please try again!');
    });

    it('should return unknown error when message is missing', () => {
      const error = { code: 'internal_server_error' };
      expect(getSanitizedErrorMessage(error)).toBe('Something went wrong. Please try again!');
    });

    it('should return unknown error for empty error object', () => {
      const error = {};
      expect(getSanitizedErrorMessage(error)).toBe('Something went wrong. Please try again!');
    });
  });
});
