import noteReducer, {
  resetStatus,
  searchNotesAsync,
  getNotesTreeAsync,
  getNotesAsync,
  getNoteAsync,
  saveNoteAsync,
  deleteNoteAsync,
} from './noteSlice';
import { APIStatusType } from './common';

const initialState = {
  page: { total: 1, notes: [] as any[] },
  tree: { name: 'root', path: '', cached: false, is_dir: true },
  current: null,
  status: {
    searchNotesAsync: APIStatusType.IDLE,
    getNotesTreeAsync: APIStatusType.IDLE,
    getNotesAsync: APIStatusType.IDLE,
    getNoteAsync: APIStatusType.IDLE,
    saveNoteAsync: APIStatusType.IDLE,
    deleteNoteAsync: APIStatusType.IDLE,
  },
};

describe('noteSlice reducer', () => {
  it('returns initial state for unknown action', () => {
    const state = noteReducer(undefined, { type: 'unknown' });
    expect(state.page.notes).toEqual([]);
    expect(state.current).toBeNull();
    expect(state.tree.name).toBe('root');
  });

  describe('resetStatus', () => {
    it('resets all statuses to IDLE', () => {
      const modified = {
        ...initialState,
        status: {
          ...initialState.status,
          searchNotesAsync: APIStatusType.LOADING,
          getNoteAsync: APIStatusType.FAIL,
        },
      };
      const state = noteReducer(modified, resetStatus());
      expect(state.status.searchNotesAsync).toBe(APIStatusType.IDLE);
      expect(state.status.getNoteAsync).toBe(APIStatusType.IDLE);
    });
  });

  describe('searchNotesAsync', () => {
    it('sets LOADING on pending', () => {
      const state = noteReducer(initialState, searchNotesAsync.pending('', undefined));
      expect(state.status.searchNotesAsync).toBe(APIStatusType.LOADING);
    });

    it('sets notes and IDLE on fulfilled', () => {
      const payload = { total: 2, notes: [{ sha: 's1', path: 'a.md', content: '', size: 0, is_dir: false }] };
      const state = noteReducer(initialState, searchNotesAsync.fulfilled(payload, '', undefined));
      expect(state.page.total).toBe(2);
      expect(state.page.notes).toHaveLength(1);
      expect(state.status.searchNotesAsync).toBe(APIStatusType.IDLE);
    });

    it('resets page and sets FAIL on rejected', () => {
      const state = noteReducer(initialState, searchNotesAsync.rejected(new Error('fail'), '', undefined));
      expect(state.page.notes).toEqual([]);
      expect(state.status.searchNotesAsync).toBe(APIStatusType.FAIL);
    });
  });

  describe('getNotesTreeAsync', () => {
    it('sets LOADING on pending', () => {
      const state = noteReducer(initialState, getNotesTreeAsync.pending(''));
      expect(state.status.getNotesTreeAsync).toBe(APIStatusType.LOADING);
    });

    it('builds tree and sets IDLE on fulfilled', () => {
      const notes = [{ sha: 's1', path: 'dir/note.md', content: '', size: 0, is_dir: false }];
      const state = noteReducer(initialState, getNotesTreeAsync.fulfilled(notes, ''));
      expect(state.page.notes).toEqual(notes);
      expect(state.tree.children).toBeDefined();
      expect(state.status.getNotesTreeAsync).toBe(APIStatusType.IDLE);
    });

    it('sets FAIL on rejected', () => {
      const state = noteReducer(initialState, getNotesTreeAsync.rejected(new Error('fail'), ''));
      expect(state.status.getNotesTreeAsync).toBe(APIStatusType.FAIL);
      expect(state.page.notes).toEqual([]);
    });
  });

  describe('getNotesAsync', () => {
    it('sets LOADING on pending', () => {
      const state = noteReducer(initialState, getNotesAsync.pending('', 'path'));
      expect(state.status.getNotesAsync).toBe(APIStatusType.LOADING);
    });

    it('updates tree on fulfilled', () => {
      const notes = [{ sha: 's1', path: 'note.md', content: 'c', size: 1, is_dir: false }];
      const state = noteReducer(initialState, getNotesAsync.fulfilled(notes, '', 'path'));
      expect(state.page.notes).toEqual(notes);
      expect(state.status.getNotesAsync).toBe(APIStatusType.IDLE);
    });

    it('sets FAIL on rejected', () => {
      const state = noteReducer(initialState, getNotesAsync.rejected(new Error('fail'), '', 'path'));
      expect(state.status.getNotesAsync).toBe(APIStatusType.FAIL);
    });
  });

  describe('getNoteAsync', () => {
    it('clears current and sets LOADING on pending', () => {
      const withCurrent = { ...initialState, current: { sha: 's', path: 'x.md', content: '', size: 0, is_dir: false } };
      const state = noteReducer(withCurrent, getNoteAsync.pending('', 'path'));
      expect(state.current).toBeNull();
      expect(state.status.getNoteAsync).toBe(APIStatusType.LOADING);
    });

    it('sets current note on fulfilled', () => {
      const note = { sha: 's1', path: 'note.md', content: 'hello', size: 5, is_dir: false };
      const state = noteReducer(initialState, getNoteAsync.fulfilled(note, '', 'note.md'));
      expect(state.current).toEqual(note);
      expect(state.status.getNoteAsync).toBe(APIStatusType.IDLE);
    });

    it('sets FAIL on rejected', () => {
      const state = noteReducer(initialState, getNoteAsync.rejected(new Error('fail'), '', 'path'));
      expect(state.status.getNoteAsync).toBe(APIStatusType.FAIL);
    });
  });

  describe('saveNoteAsync', () => {
    it('sets LOADING on pending', () => {
      const state = noteReducer(initialState, saveNoteAsync.pending('', { path: 'p', content: 'c' }));
      expect(state.status.saveNoteAsync).toBe(APIStatusType.LOADING);
    });

    it('adds saved note to page on fulfilled', () => {
      const payload = { sha: 'new-sha', path: 'note.md', content: 'new content', size: 11, is_dir: false };
      const state = noteReducer(initialState, saveNoteAsync.fulfilled(payload, '', { path: 'note.md', content: 'new content' }));
      expect(state.page.notes).toContainEqual(payload);
      expect(state.status.saveNoteAsync).toBe(APIStatusType.IDLE);
    });

    it('sets FAIL on rejected', () => {
      const state = noteReducer(initialState, saveNoteAsync.rejected(new Error('fail'), '', { path: 'p', content: 'c' }));
      expect(state.status.saveNoteAsync).toBe(APIStatusType.FAIL);
    });
  });

  describe('deleteNoteAsync', () => {
    it('sets LOADING on pending', () => {
      const arg = { name: 'note.md', path: 'note.md', sha: 's1', is_dir: false, cached: false };
      const state = noteReducer(initialState, deleteNoteAsync.pending('', arg));
      expect(state.status.deleteNoteAsync).toBe(APIStatusType.LOADING);
    });

    it('removes note from page on fulfilled', () => {
      const note = { sha: 's1', path: 'note.md', content: 'c', size: 1, is_dir: false };
      const stateWithNote = {
        ...initialState,
        page: { total: 1, notes: [note] },
      };
      const treeNode = { name: 'note.md', path: 'note.md', sha: 's1', is_dir: false, cached: false };
      const state = noteReducer(stateWithNote, deleteNoteAsync.fulfilled(treeNode, '', treeNode));
      expect(state.page.notes).toHaveLength(0);
      expect(state.status.deleteNoteAsync).toBe(APIStatusType.IDLE);
    });

    it('sets FAIL on rejected', () => {
      const arg = { name: 'note.md', path: 'note.md', sha: 's1', is_dir: false, cached: false };
      const state = noteReducer(initialState, deleteNoteAsync.rejected(new Error('fail'), '', arg));
      expect(state.status.deleteNoteAsync).toBe(APIStatusType.FAIL);
    });
  });
});
