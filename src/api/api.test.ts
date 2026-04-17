import { API_URL } from './api';

describe('api', () => {
  describe('API_URL', () => {
    it('should have /api/v1 suffix', () => {
      expect(API_URL).toContain('/api/v1');
    });
  });
});

describe('api functions with mocked fetch', () => {
  const mockToken = 'test-token-123';

  // Mock localStorage
  const localStorageMock = (() => {
    let store: Record<string, string> = { token: mockToken };
    return {
      getItem: jest.fn((key: string) => store[key] || null),
      setItem: jest.fn((key: string, value: string) => { store[key] = value; }),
      removeItem: jest.fn((key: string) => { delete store[key]; }),
      clear: jest.fn(() => { store = {}; }),
    };
  })();

  Object.defineProperty(window, 'localStorage', { value: localStorageMock });

  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(mockToken);
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('getToken', () => {
    it('should fetch token and store in localStorage', async () => {
      const { getToken } = require('./api');
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        text: () => Promise.resolve('new-token'),
      });

      await getToken();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/auth/token'),
        expect.objectContaining({ credentials: 'include' })
      );
      expect(localStorageMock.setItem).toHaveBeenCalledWith('token', 'new-token');
    });

    it('should reject when response is not ok', async () => {
      const { getToken } = require('./api');
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
      });

      await expect(getToken()).rejects.toBe('retrieving token failed');
    });
  });

  describe('getUserProfile', () => {
    it('should fetch user profile with auth header', async () => {
      const { getUserProfile } = require('./api');
      const mockUser = { name: 'Test', email: 'test@test.com' };
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockUser),
      });

      const result = await getUserProfile();
      expect(result).toEqual(mockUser);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/user/me'),
        expect.objectContaining({ headers: expect.any(Headers) })
      );
    });

    it('should reject when token is missing', async () => {
      const { getUserProfile } = require('./api');
      localStorageMock.getItem.mockReturnValueOnce(null);

      await expect(getUserProfile()).rejects.toBe('token missing. fetching user profile failed');
    });

    it('should reject when response is not ok', async () => {
      const { getUserProfile } = require('./api');
      const errorResponse = { code: 'internal_server_error', message: 'Server error' };
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve(errorResponse),
      });

      await expect(getUserProfile()).rejects.toEqual(errorResponse);
    });
  });

  describe('getUserRepos', () => {
    it('should fetch user repos', async () => {
      const { getUserRepos } = require('./api');
      const mockRepos = [{ name: 'notes', visibility: 'private' }];
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockRepos),
      });

      const result = await getUserRepos();
      expect(result).toEqual(mockRepos);
    });

    it('should reject on error response', async () => {
      const { getUserRepos } = require('./api');
      const errorResponse = { message: 'Unauthorized' };
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve(errorResponse),
      });

      await expect(getUserRepos()).rejects.toEqual(errorResponse);
    });
  });

  describe('searchNotes', () => {
    it('should search notes with default page', async () => {
      const { searchNotes } = require('./api');
      const mockResult = { total: 1, notes: [] };
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResult),
      });

      const result = await searchNotes();
      expect(result).toEqual(mockResult);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('page=1'),
        expect.any(Object)
      );
    });

    it('should search notes with custom page', async () => {
      const { searchNotes } = require('./api');
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ total: 0, notes: [] }),
      });

      await searchNotes(3);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('page=3'),
        expect.any(Object)
      );
    });
  });

  describe('getNotesTree', () => {
    it('should fetch notes tree', async () => {
      const { getNotesTree } = require('./api');
      const mockTree = [{ sha: '1', path: 'note.md', content: '', size: 0, is_dir: false }];
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockTree),
      });

      const result = await getNotesTree();
      expect(result).toEqual(mockTree);
    });
  });

  describe('getNote', () => {
    it('should fetch a single note', async () => {
      const { getNote } = require('./api');
      const mockNote = { sha: '1', path: 'note.md', content: 'hello', size: 5, is_dir: false };
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockNote),
      });

      const result = await getNote('note.md');
      expect(result).toEqual(mockNote);
    });
  });

  describe('saveNote', () => {
    it('should save a note with POST', async () => {
      const { saveNote } = require('./api');
      const mockResponse = { sha: 'new-sha', path: 'note.md', content: 'content', size: 7, is_dir: false };
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await saveNote('note.md', 'content', 'old-sha');
      expect(result).toEqual(mockResponse);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/notes/'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ sha: 'old-sha', content: 'content' }),
        })
      );
    });
  });

  describe('deleteNote', () => {
    it('should delete a note with DELETE', async () => {
      const { deleteNote } = require('./api');
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
      });

      await deleteNote('note.md', 'sha123');
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/notes/'),
        expect.objectContaining({
          method: 'DELETE',
          body: JSON.stringify({ sha: 'sha123' }),
        })
      );
    });

    it('should reject on error', async () => {
      const { deleteNote } = require('./api');
      const errorResponse = { message: 'Not found' };
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve(errorResponse),
      });

      await expect(deleteNote('note.md', 'sha123')).rejects.toEqual(errorResponse);
    });
  });

  describe('autoSetupRepo', () => {
    it('should call auto setup endpoint', async () => {
      const { autoSetupRepo } = require('./api');
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
      });

      await autoSetupRepo('my-notes');
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/user/preference/auto/repo?repoName=my-notes'),
        expect.objectContaining({ method: 'POST' })
      );
    });
  });

  describe('saveDefaultRepo', () => {
    it('should save default repo with POST', async () => {
      const { saveDefaultRepo } = require('./api');
      const repo = { name: 'notes', visibility: 'private' };
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
      });

      await saveDefaultRepo(repo);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/user/preference/repo'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(repo),
        })
      );
    });
  });

  describe('getAllNotes', () => {
    it('should fetch all notes for a path', async () => {
      const { getAllNotes } = require('./api');
      const mockNotes = [{ sha: '1', path: 'folder/note.md', content: 'hi', size: 2, is_dir: false }];
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockNotes),
      });

      const result = await getAllNotes('folder');
      expect(result).toEqual(mockNotes);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('path='),
        expect.any(Object)
      );
    });
  });
});
