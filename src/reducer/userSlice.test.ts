import userReducer, {
  userLoading,
  userLogout,
  getUserProfileAsync,
} from './userSlice';
import { APIStatusType } from './common';

const initialState = {
  value: null,
  status: APIStatusType.IDLE,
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

beforeEach(() => {
  localStorageMock.clear();
  jest.clearAllMocks();
});

describe('userSlice reducer', () => {
  it('returns initial state for unknown action', () => {
    const state = userReducer(undefined, { type: 'unknown' });
    expect(state.value).toBeNull();
    expect(state.status).toBe(APIStatusType.IDLE);
  });

  describe('userLoading', () => {
    it('sets status to LOADING', () => {
      const state = userReducer(initialState, userLoading());
      expect(state.status).toBe(APIStatusType.LOADING);
    });
  });

  describe('userLogout', () => {
    it('clears user and removes token from localStorage', () => {
      const loggedInState = {
        value: { email: 'a@b.com', name: 'Test', location: '', avatar_url: '' },
        status: APIStatusType.IDLE,
      };
      localStorageMock.setItem('token', 'abc123');

      const state = userReducer(loggedInState, userLogout());
      expect(state.value).toBeNull();
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('token');
    });
  });

  describe('getUserProfileAsync', () => {
    it('sets LOADING on pending', () => {
      const state = userReducer(initialState, getUserProfileAsync.pending(''));
      expect(state.status).toBe(APIStatusType.LOADING);
    });

    it('sets user on fulfilled', () => {
      const user = { email: 'a@b.com', name: 'Test User', location: 'NYC', avatar_url: 'http://img.png' };
      const state = userReducer(initialState, getUserProfileAsync.fulfilled(user, ''));
      expect(state.value).toEqual(user);
      expect(state.status).toBe(APIStatusType.IDLE);
    });

    it('clears user and removes token on rejected', () => {
      const loggedInState = {
        value: { email: 'a@b.com', name: 'Test', location: '', avatar_url: '' },
        status: APIStatusType.IDLE,
      };
      const state = userReducer(loggedInState, getUserProfileAsync.rejected(new Error('fail'), ''));
      expect(state.value).toBeNull();
      expect(state.status).toBe(APIStatusType.FAIL);
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('token');
    });
  });
});
