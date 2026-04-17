import preferenceReducer, {
  setThemeMode,
  getUserReposAsync,
  autoSetupRepoAsync,
  saveDefaultRepoAsync,
} from './preferenceSlice';
import { APIStatusType } from './common';

const initialState = {
  userRepos: [] as any[],
  status: {
    getUserReposAsync: APIStatusType.IDLE,
    autoSetupRepoAsync: APIStatusType.IDLE,
    saveDefaultRepoAsync: APIStatusType.IDLE,
  },
  themeMode: 'system' as const,
};

describe('preferenceSlice reducer', () => {
  it('returns initial state for unknown action', () => {
    const state = preferenceReducer(undefined, { type: 'unknown' });
    expect(state.themeMode).toBe('system');
    expect(state.userRepos).toEqual([]);
  });

  describe('setThemeMode', () => {
    it('sets theme to dark', () => {
      const state = preferenceReducer(initialState, setThemeMode('dark'));
      expect(state.themeMode).toBe('dark');
    });

    it('sets theme to light', () => {
      const state = preferenceReducer(initialState, setThemeMode('light'));
      expect(state.themeMode).toBe('light');
    });

    it('sets theme back to system', () => {
      const darkState = { ...initialState, themeMode: 'dark' as const };
      const state = preferenceReducer(darkState, setThemeMode('system'));
      expect(state.themeMode).toBe('system');
    });
  });

  describe('getUserReposAsync', () => {
    it('sets LOADING on pending', () => {
      const state = preferenceReducer(initialState, getUserReposAsync.pending(''));
      expect(state.status.getUserReposAsync).toBe(APIStatusType.LOADING);
    });

    it('sets repos on fulfilled', () => {
      const repos = [{ name: 'notes', visibility: 'private' }];
      const state = preferenceReducer(initialState, getUserReposAsync.fulfilled(repos, ''));
      expect(state.userRepos).toEqual(repos);
      expect(state.status.getUserReposAsync).toBe(APIStatusType.IDLE);
    });

    it('clears repos on rejected', () => {
      const withRepos = { ...initialState, userRepos: [{ name: 'old', visibility: 'public' }] };
      const state = preferenceReducer(withRepos, getUserReposAsync.rejected(new Error('fail'), ''));
      expect(state.userRepos).toEqual([]);
      expect(state.status.getUserReposAsync).toBe(APIStatusType.FAIL);
    });
  });

  describe('autoSetupRepoAsync', () => {
    it('sets LOADING on pending', () => {
      const state = preferenceReducer(initialState, autoSetupRepoAsync.pending('', 'repo'));
      expect(state.status.autoSetupRepoAsync).toBe(APIStatusType.LOADING);
    });

    it('sets IDLE on fulfilled', () => {
      const state = preferenceReducer(initialState, autoSetupRepoAsync.fulfilled(undefined, '', 'repo'));
      expect(state.status.autoSetupRepoAsync).toBe(APIStatusType.IDLE);
    });

    it('sets FAIL on rejected', () => {
      const state = preferenceReducer(initialState, autoSetupRepoAsync.rejected(new Error('fail'), '', 'repo'));
      expect(state.status.autoSetupRepoAsync).toBe(APIStatusType.FAIL);
    });
  });

  describe('saveDefaultRepoAsync', () => {
    it('sets LOADING on pending', () => {
      const repo = { name: 'notes', visibility: 'private' };
      const state = preferenceReducer(initialState, saveDefaultRepoAsync.pending('', repo));
      expect(state.status.saveDefaultRepoAsync).toBe(APIStatusType.LOADING);
    });

    it('sets IDLE on fulfilled', () => {
      const repo = { name: 'notes', visibility: 'private' };
      const state = preferenceReducer(initialState, saveDefaultRepoAsync.fulfilled(undefined, '', repo));
      expect(state.status.saveDefaultRepoAsync).toBe(APIStatusType.IDLE);
    });

    it('sets FAIL on rejected', () => {
      const repo = { name: 'notes', visibility: 'private' };
      const state = preferenceReducer(initialState, saveDefaultRepoAsync.rejected(new Error('fail'), '', repo));
      expect(state.status.saveDefaultRepoAsync).toBe(APIStatusType.FAIL);
    });
  });
});
