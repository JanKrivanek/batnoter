import preferenceReducer, {
  setThemeMode,
  getUserReposAsync,
  autoSetupRepoAsync,
  saveDefaultRepoAsync,
  selectUserRepos,
  selectPreferenceAPIStatus,
  selectThemeMode,
} from './preferenceSlice';
import { APIStatusType } from './common';

const initialState = {
  userRepos: [],
  status: {
    getUserReposAsync: APIStatusType.IDLE,
    autoSetupRepoAsync: APIStatusType.IDLE,
    saveDefaultRepoAsync: APIStatusType.IDLE,
  },
  themeMode: 'system' as const,
};

describe('preferenceSlice', () => {
  describe('reducers', () => {
    it('should return the initial state', () => {
      expect(preferenceReducer(undefined, { type: 'unknown' })).toEqual(initialState);
    });

    it('should handle setThemeMode to dark', () => {
      const result = preferenceReducer(initialState, setThemeMode('dark'));
      expect(result.themeMode).toBe('dark');
    });

    it('should handle setThemeMode to light', () => {
      const result = preferenceReducer(initialState, setThemeMode('light'));
      expect(result.themeMode).toBe('light');
    });

    it('should handle setThemeMode to system', () => {
      const darkState = { ...initialState, themeMode: 'dark' as const };
      const result = preferenceReducer(darkState, setThemeMode('system'));
      expect(result.themeMode).toBe('system');
    });
  });

  describe('getUserReposAsync', () => {
    it('should set LOADING on pending', () => {
      const result = preferenceReducer(initialState, getUserReposAsync.pending(''));
      expect(result.status.getUserReposAsync).toBe(APIStatusType.LOADING);
    });

    it('should set repos and IDLE on fulfilled', () => {
      const repos = [
        { name: 'notes', visibility: 'private', default_branch: 'main' },
        { name: 'blog', visibility: 'public', default_branch: 'master' },
      ];
      const result = preferenceReducer(initialState, getUserReposAsync.fulfilled(repos, ''));
      expect(result.userRepos).toEqual(repos);
      expect(result.status.getUserReposAsync).toBe(APIStatusType.IDLE);
    });

    it('should clear repos and set FAIL on rejected', () => {
      const stateWithRepos = {
        ...initialState,
        userRepos: [{ name: 'notes', visibility: 'private' }],
      };
      const result = preferenceReducer(stateWithRepos, getUserReposAsync.rejected(null, ''));
      expect(result.userRepos).toEqual([]);
      expect(result.status.getUserReposAsync).toBe(APIStatusType.FAIL);
    });
  });

  describe('autoSetupRepoAsync', () => {
    it('should set LOADING on pending', () => {
      const result = preferenceReducer(initialState, autoSetupRepoAsync.pending('', ''));
      expect(result.status.autoSetupRepoAsync).toBe(APIStatusType.LOADING);
    });

    it('should set IDLE on fulfilled', () => {
      const result = preferenceReducer(initialState, autoSetupRepoAsync.fulfilled(undefined, '', ''));
      expect(result.status.autoSetupRepoAsync).toBe(APIStatusType.IDLE);
    });

    it('should set FAIL on rejected', () => {
      const result = preferenceReducer(initialState, autoSetupRepoAsync.rejected(null, '', ''));
      expect(result.status.autoSetupRepoAsync).toBe(APIStatusType.FAIL);
    });
  });

  describe('saveDefaultRepoAsync', () => {
    const repo = { name: 'notes', visibility: 'private' };

    it('should set LOADING on pending', () => {
      const result = preferenceReducer(initialState, saveDefaultRepoAsync.pending('', repo));
      expect(result.status.saveDefaultRepoAsync).toBe(APIStatusType.LOADING);
    });

    it('should set IDLE on fulfilled', () => {
      const result = preferenceReducer(initialState, saveDefaultRepoAsync.fulfilled(undefined, '', repo));
      expect(result.status.saveDefaultRepoAsync).toBe(APIStatusType.IDLE);
    });

    it('should set FAIL on rejected', () => {
      const result = preferenceReducer(initialState, saveDefaultRepoAsync.rejected(null, '', repo));
      expect(result.status.saveDefaultRepoAsync).toBe(APIStatusType.FAIL);
    });
  });

  describe('selectors', () => {
    const state = {
      notes: { page: { total: 1, notes: [] }, tree: { name: 'root', path: '', cached: false, is_dir: true }, current: null, status: {} },
      user: { value: null, status: APIStatusType.IDLE },
      preference: initialState,
    };

    it('selectUserRepos should return user repos', () => {
      expect(selectUserRepos(state as any)).toEqual([]);
    });

    it('selectPreferenceAPIStatus should return status', () => {
      expect(selectPreferenceAPIStatus(state as any)).toEqual(initialState.status);
    });

    it('selectThemeMode should return theme mode', () => {
      expect(selectThemeMode(state as any)).toBe('system');
    });
  });
});
