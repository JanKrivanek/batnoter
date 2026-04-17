import userReducer, {
  userLoading,
  userLogout,
  getUserProfileAsync,
  selectUser,
  selectUserAPIStatus,
} from './userSlice';
import { APIStatusType } from './common';

const initialState = {
  value: null,
  status: APIStatusType.IDLE,
};

const mockUser = {
  email: 'test@example.com',
  name: 'Test User',
  location: 'Earth',
  avatar_url: 'https://example.com/avatar.png',
  default_repo: {
    name: 'notes',
    visibility: 'private',
    default_branch: 'main',
  },
};

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: jest.fn((key: string) => store[key] || null),
    setItem: jest.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: jest.fn((key: string) => { delete store[key]; }),
    clear: jest.fn(() => { store = {}; }),
  };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });

describe('userSlice', () => {
  beforeEach(() => {
    localStorageMock.clear();
    jest.clearAllMocks();
  });

  describe('reducers', () => {
    it('should return the initial state', () => {
      expect(userReducer(undefined, { type: 'unknown' })).toEqual(initialState);
    });

    it('should handle userLoading', () => {
      const result = userReducer(initialState, userLoading());
      expect(result.status).toBe(APIStatusType.LOADING);
    });

    it('should handle userLogout', () => {
      const loggedInState = { value: mockUser, status: APIStatusType.IDLE };
      const result = userReducer(loggedInState, userLogout());
      expect(result.value).toBeNull();
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('token');
    });

    it('should handle userLogout when already logged out', () => {
      const result = userReducer(initialState, userLogout());
      expect(result.value).toBeNull();
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('token');
    });
  });

  describe('getUserProfileAsync', () => {
    it('should set LOADING on pending', () => {
      const result = userReducer(initialState, getUserProfileAsync.pending(''));
      expect(result.status).toBe(APIStatusType.LOADING);
    });

    it('should set user and IDLE on fulfilled', () => {
      const result = userReducer(initialState, getUserProfileAsync.fulfilled(mockUser, ''));
      expect(result.value).toEqual(mockUser);
      expect(result.status).toBe(APIStatusType.IDLE);
    });

    it('should clear user, remove token and set FAIL on rejected', () => {
      const loggedInState = { value: mockUser, status: APIStatusType.LOADING };
      const result = userReducer(loggedInState, getUserProfileAsync.rejected(null, ''));
      expect(result.value).toBeNull();
      expect(result.status).toBe(APIStatusType.FAIL);
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('token');
    });
  });

  describe('selectors', () => {
    const state = {
      notes: { page: { total: 1, notes: [] }, tree: { name: 'root', path: '', cached: false, is_dir: true }, current: null, status: {} },
      user: { value: mockUser, status: APIStatusType.IDLE },
      preference: { userRepos: [], status: {}, themeMode: 'system' as const },
    };

    it('selectUser should return user', () => {
      expect(selectUser(state as any)).toEqual(mockUser);
    });

    it('selectUserAPIStatus should return status', () => {
      expect(selectUserAPIStatus(state as any)).toBe(APIStatusType.IDLE);
    });

    it('selectUser should return null when no user', () => {
      const noUserState = { ...state, user: { value: null, status: APIStatusType.IDLE } };
      expect(selectUser(noUserState as any)).toBeNull();
    });
  });
});
