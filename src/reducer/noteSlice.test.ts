import noteReducer, {
  resetStatus,
  selectCurrentNote,
  selectNotesPage,
  selectNotesTree,
  selectNoteAPIStatus,
  searchNotesAsync,
  getNotesTreeAsync,
  getNotesAsync,
  getNoteAsync,
  saveNoteAsync,
  deleteNoteAsync,
} from './noteSlice';
import { APIStatusType } from './common';

const initialState = {
  page: {
    total: 1,
    notes: [],
  },
  tree: {
    name: 'root',
    path: '',
    cached: false,
    is_dir: true,
  },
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

describe('noteSlice', () => {
  describe('reducers', () => {
    it('should return the initial state', () => {
      expect(noteReducer(undefined, { type: 'unknown' })).toEqual(initialState);
    });

    it('should handle resetStatus', () => {
      const modifiedState = {
        ...initialState,
        status: {
          ...initialState.status,
          searchNotesAsync: APIStatusType.LOADING,
          getNoteAsync: APIStatusType.FAIL,
        },
      };
      const result = noteReducer(modifiedState, resetStatus());
      expect(result.status).toEqual(initialState.status);
    });
  });

  describe('searchNotesAsync', () => {
    it('should set status to LOADING on pending', () => {
      const result = noteReducer(initialState, searchNotesAsync.pending('', undefined));
      expect(result.status.searchNotesAsync).toBe(APIStatusType.LOADING);
    });

    it('should set notes and status to IDLE on fulfilled', () => {
      const payload = {
        total: 2,
        notes: [
          { sha: 'sha1', path: 'note1.md', content: 'content1', size: 10, is_dir: false },
          { sha: 'sha2', path: 'note2.md', content: 'content2', size: 20, is_dir: false },
        ],
      };
      const result = noteReducer(initialState, searchNotesAsync.fulfilled(payload, '', undefined));
      expect(result.page).toEqual(payload);
      expect(result.status.searchNotesAsync).toBe(APIStatusType.IDLE);
      expect(result.tree.children).toBeDefined();
    });

    it('should reset page and set status to FAIL on rejected', () => {
      const result = noteReducer(initialState, searchNotesAsync.rejected(null, '', undefined));
      expect(result.page).toEqual(initialState.page);
      expect(result.status.searchNotesAsync).toBe(APIStatusType.FAIL);
    });
  });

  describe('getNotesTreeAsync', () => {
    it('should set status to LOADING on pending', () => {
      const result = noteReducer(initialState, getNotesTreeAsync.pending(''));
      expect(result.status.getNotesTreeAsync).toBe(APIStatusType.LOADING);
    });

    it('should build tree and set IDLE on fulfilled', () => {
      const payload = [
        { sha: 'sha1', path: 'folder/note.md', content: '', size: 10, is_dir: false },
      ];
      const result = noteReducer(initialState, getNotesTreeAsync.fulfilled(payload, ''));
      expect(result.status.getNotesTreeAsync).toBe(APIStatusType.IDLE);
      expect(result.page.notes).toEqual(payload);
      expect(result.tree.children).toBeDefined();
    });

    it('should reset notes and set FAIL on rejected', () => {
      const result = noteReducer(initialState, getNotesTreeAsync.rejected(null, ''));
      expect(result.status.getNotesTreeAsync).toBe(APIStatusType.FAIL);
      expect(result.page.notes).toEqual([]);
    });
  });

  describe('getNotesAsync', () => {
    it('should set status to LOADING on pending', () => {
      const result = noteReducer(initialState, getNotesAsync.pending('', ''));
      expect(result.status.getNotesAsync).toBe(APIStatusType.LOADING);
    });

    it('should update tree and set IDLE on fulfilled', () => {
      const payload = [
        { sha: 'sha1', path: 'note.md', content: 'hello', size: 5, is_dir: false },
      ];
      const result = noteReducer(initialState, getNotesAsync.fulfilled(payload, '', ''));
      expect(result.status.getNotesAsync).toBe(APIStatusType.IDLE);
      expect(result.page.notes).toEqual(payload);
    });

    it('should reset notes and set FAIL on rejected', () => {
      const result = noteReducer(initialState, getNotesAsync.rejected(null, '', ''));
      expect(result.status.getNotesAsync).toBe(APIStatusType.FAIL);
    });
  });

  describe('getNoteAsync', () => {
    it('should clear current note and set LOADING on pending', () => {
      const stateWithCurrent = {
        ...initialState,
        current: { sha: 'old', path: 'old.md', content: 'old', size: 3, is_dir: false },
      };
      const result = noteReducer(stateWithCurrent, getNoteAsync.pending('', ''));
      expect(result.current).toBeNull();
      expect(result.status.getNoteAsync).toBe(APIStatusType.LOADING);
    });

    it('should set current note and IDLE on fulfilled', () => {
      const payload = { sha: 'sha1', path: 'note.md', content: 'hello', size: 5, is_dir: false };
      const result = noteReducer(initialState, getNoteAsync.fulfilled(payload, '', ''));
      expect(result.current).toEqual(payload);
      expect(result.status.getNoteAsync).toBe(APIStatusType.IDLE);
    });

    it('should set FAIL on rejected', () => {
      const result = noteReducer(initialState, getNoteAsync.rejected(null, '', ''));
      expect(result.status.getNoteAsync).toBe(APIStatusType.FAIL);
    });
  });

  describe('saveNoteAsync', () => {
    it('should set LOADING on pending', () => {
      const result = noteReducer(initialState, saveNoteAsync.pending('', { path: '', content: '' }));
      expect(result.status.saveNoteAsync).toBe(APIStatusType.LOADING);
    });

    it('should add saved note to page and tree on fulfilled', () => {
      const payload = { sha: 'sha1', path: 'new.md', content: 'content', size: 7, is_dir: false };
      const result = noteReducer(initialState, saveNoteAsync.fulfilled(payload, '', { path: 'new.md', content: 'content' }));
      expect(result.status.saveNoteAsync).toBe(APIStatusType.IDLE);
      expect(result.page.notes).toContainEqual(payload);
    });

    it('should replace existing note with same sha on fulfilled', () => {
      const existingState = {
        ...initialState,
        page: {
          total: 1,
          notes: [{ sha: 'sha1', path: 'note.md', content: 'old', size: 3, is_dir: false }],
        },
      };
      const payload = { sha: 'sha1', path: 'note.md', content: 'updated', size: 7, is_dir: false };
      const result = noteReducer(existingState, saveNoteAsync.fulfilled(payload, '', { path: 'note.md', content: 'updated', sha: 'sha1' }));
      expect(result.page.notes).toHaveLength(1);
      expect(result.page.notes[0].content).toBe('updated');
    });

    it('should set FAIL on rejected', () => {
      const result = noteReducer(initialState, saveNoteAsync.rejected(null, '', { path: '', content: '' }));
      expect(result.status.saveNoteAsync).toBe(APIStatusType.FAIL);
    });
  });

  describe('deleteNoteAsync', () => {
    it('should set LOADING on pending', () => {
      const arg = { name: 'note.md', path: 'note.md', cached: false, is_dir: false };
      const result = noteReducer(initialState, deleteNoteAsync.pending('', arg));
      expect(result.status.deleteNoteAsync).toBe(APIStatusType.LOADING);
    });

    it('should remove note from page and tree on fulfilled', () => {
      const note = { sha: 'sha1', path: 'note.md', content: 'x', size: 1, is_dir: false };
      const stateWithNote = {
        ...initialState,
        page: { total: 1, notes: [note] },
        tree: {
          ...initialState.tree,
          children: [{ name: 'note.md', sha: 'sha1', path: 'note.md', cached: true, is_dir: false }],
        },
      };
      const treeNode = { name: 'note.md', sha: 'sha1', path: 'note.md', cached: true, is_dir: false };
      const result = noteReducer(stateWithNote, deleteNoteAsync.fulfilled(treeNode, '', treeNode));
      expect(result.page.notes).toHaveLength(0);
      expect(result.status.deleteNoteAsync).toBe(APIStatusType.IDLE);
    });

    it('should set FAIL on rejected', () => {
      const arg = { name: 'note.md', path: 'note.md', cached: false, is_dir: false };
      const result = noteReducer(initialState, deleteNoteAsync.rejected(null, '', arg));
      expect(result.status.deleteNoteAsync).toBe(APIStatusType.FAIL);
    });
  });

  describe('selectors', () => {
    const state = {
      notes: initialState,
      user: { value: null, status: APIStatusType.IDLE },
      preference: { userRepos: [], status: {}, themeMode: 'system' as const },
    };

    it('selectCurrentNote should return current note', () => {
      expect(selectCurrentNote(state)).toBeNull();
    });

    it('selectNotesPage should return notes page', () => {
      expect(selectNotesPage(state)).toEqual(initialState.page);
    });

    it('selectNotesTree should return notes tree', () => {
      expect(selectNotesTree(state)).toEqual(initialState.tree);
    });

    it('selectNoteAPIStatus should return status', () => {
      expect(selectNoteAPIStatus(state)).toEqual(initialState.status);
    });
  });
});
