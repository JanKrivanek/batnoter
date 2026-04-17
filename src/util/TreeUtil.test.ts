import { NoteResponsePayload, TreeNode } from '../reducer/noteSlice';
import TreeUtil from './TreeUtil';

const makeRootNode = (): TreeNode => ({
  name: 'root',
  path: '',
  cached: false,
  is_dir: true,
});

const makeNote = (path: string, content?: string): NoteResponsePayload => ({
  sha: 'sha-' + path,
  path,
  content: content || '',
  size: 100,
  is_dir: false,
});

describe('TreeUtil', () => {
  describe('parse', () => {
    it('should parse a single flat file', () => {
      const root = makeRootNode();
      const notes = [makeNote('note.md', 'content')];
      const tree = TreeUtil.parse(root, notes);

      expect(tree.children).toHaveLength(1);
      expect(tree.children![0].name).toBe('note.md');
      expect(tree.children![0].path).toBe('note.md');
      expect(tree.children![0].cached).toBe(true); // has content
    });

    it('should parse nested files with directories', () => {
      const root = makeRootNode();
      const notes = [makeNote('folder/note.md')];
      const tree = TreeUtil.parse(root, notes);

      expect(tree.children).toHaveLength(1);
      expect(tree.children![0].name).toBe('folder');
      expect(tree.children![0].is_dir).toBe(true);
      expect(tree.children![0].children).toHaveLength(1);
      expect(tree.children![0].children![0].name).toBe('note.md');
    });

    it('should parse multiple files in same directory', () => {
      const root = makeRootNode();
      const notes = [
        makeNote('folder/a.md'),
        makeNote('folder/b.md'),
      ];
      const tree = TreeUtil.parse(root, notes);

      expect(tree.children).toHaveLength(1);
      const folder = tree.children![0];
      expect(folder.name).toBe('folder');
      expect(folder.children).toHaveLength(2);
    });

    it('should sort directories before files', () => {
      const root = makeRootNode();
      const notes = [
        makeNote('a.md'),
        makeNote('folder/b.md'),
      ];
      const tree = TreeUtil.parse(root, notes);

      expect(tree.children!.length).toBe(2);
      expect(tree.children![0].is_dir).toBe(true);
      expect(tree.children![0].name).toBe('folder');
      expect(tree.children![1].name).toBe('a.md');
    });

    it('should set cached flag based on content presence for files', () => {
      const root = makeRootNode();
      // File with content - cached should be true (!!content)
      const notesWithContent = [makeNote('note.md', 'some content')];
      const tree1 = TreeUtil.parse(root, notesWithContent, true);
      expect(tree1.children![0].cached).toBe(true);

      // File without content - cached should be false (!!'' is false)
      const notesNoContent = [makeNote('note.md', '')];
      const tree2 = TreeUtil.parse(makeRootNode(), notesNoContent, true);
      expect(tree2.children![0].cached).toBe(false);
    });

    it('should set directory cached flag based on cache parameter', () => {
      const root = makeRootNode();
      const notes = [makeNote('folder/note.md', 'content')];

      const treeTrue = TreeUtil.parse(root, notes, true);
      expect(treeTrue.children![0].cached).toBe(true); // folder
      expect(treeTrue.children![0].is_dir).toBe(true);

      const treeFalse = TreeUtil.parse(makeRootNode(), notes, false);
      expect(treeFalse.children![0].cached).toBe(false); // folder
    });

    it('should handle deeply nested paths', () => {
      const root = makeRootNode();
      const notes = [makeNote('a/b/c/deep.md')];
      const tree = TreeUtil.parse(root, notes);

      expect(tree.children![0].name).toBe('a');
      expect(tree.children![0].children![0].name).toBe('b');
      expect(tree.children![0].children![0].children![0].name).toBe('c');
      expect(tree.children![0].children![0].children![0].children![0].name).toBe('deep.md');
    });

    it('should handle empty notes array', () => {
      const root = makeRootNode();
      const tree = TreeUtil.parse(root, []);
      expect(tree.children).toBeUndefined();
      expect(tree.name).toBe('root');
    });

    it('should update existing file in tree', () => {
      const root = makeRootNode();
      const notes1 = [makeNote('note.md', 'old content')];
      const tree1 = TreeUtil.parse(root, notes1);

      const notes2 = [makeNote('note.md', 'new content')];
      const tree2 = TreeUtil.parse(tree1, notes2);

      expect(tree2.children).toHaveLength(1);
      expect(tree2.children![0].path).toBe('note.md');
    });
  });

  describe('searchNode', () => {
    it('should find root node', () => {
      const root = makeRootNode();
      const result = TreeUtil.searchNode(root, '');
      expect(result).toBeTruthy();
      expect(result!.name).toBe('root');
    });

    it('should find a nested node', () => {
      const root = makeRootNode();
      const notes = [makeNote('folder/note.md')];
      const tree = TreeUtil.parse(root, notes);

      const result = TreeUtil.searchNode(tree, 'folder/note.md');
      expect(result).toBeTruthy();
      expect(result!.name).toBe('note.md');
    });

    it('should find a directory node', () => {
      const root = makeRootNode();
      const notes = [makeNote('folder/note.md')];
      const tree = TreeUtil.parse(root, notes);

      const result = TreeUtil.searchNode(tree, 'folder');
      expect(result).toBeTruthy();
      expect(result!.name).toBe('folder');
      expect(result!.is_dir).toBe(true);
    });

    it('should return null for non-existent path', () => {
      const root = makeRootNode();
      const result = TreeUtil.searchNode(root, 'nonexistent');
      expect(result).toBeNull();
    });

    it('should return null for non-existent path in populated tree', () => {
      const root = makeRootNode();
      const notes = [makeNote('folder/note.md')];
      const tree = TreeUtil.parse(root, notes);

      const result = TreeUtil.searchNode(tree, 'other/path');
      expect(result).toBeNull();
    });
  });

  describe('deleteNode', () => {
    it('should delete a file from root', () => {
      const root = makeRootNode();
      const notes = [makeNote('note.md')];
      const tree = TreeUtil.parse(root, notes);

      TreeUtil.deleteNode(tree, 'note.md');
      expect(tree.children).toHaveLength(0);
    });

    it('should delete a nested file and remove empty parent dirs', () => {
      const root = makeRootNode();
      const notes = [makeNote('folder/note.md')];
      const tree = TreeUtil.parse(root, notes);

      TreeUtil.deleteNode(tree, 'folder/note.md');
      // folder should be removed since it's now empty
      expect(tree.children).toHaveLength(0);
    });

    it('should not delete sibling files', () => {
      const root = makeRootNode();
      const notes = [makeNote('folder/a.md'), makeNote('folder/b.md')];
      const tree = TreeUtil.parse(root, notes);

      TreeUtil.deleteNode(tree, 'folder/a.md');
      const folder = tree.children![0];
      expect(folder.children).toHaveLength(1);
      expect(folder.children![0].path).toBe('folder/b.md');
    });

    it('should handle deleting non-existent path', () => {
      const root = makeRootNode();
      const notes = [makeNote('note.md')];
      const tree = TreeUtil.parse(root, notes);

      TreeUtil.deleteNode(tree, 'nonexistent.md');
      expect(tree.children).toHaveLength(1);
    });

    it('should handle root without children', () => {
      const root = makeRootNode();
      // should not throw
      TreeUtil.deleteNode(root, 'anything');
    });
  });

  describe('getChildDirs', () => {
    it('should return child directories', () => {
      const root = makeRootNode();
      const notes = [
        makeNote('dir1/a.md'),
        makeNote('dir2/b.md'),
        makeNote('top.md'),
      ];
      const tree = TreeUtil.parse(root, notes);

      const dirs = TreeUtil.getChildDirs(tree, '');
      expect(dirs).toContain('dir1');
      expect(dirs).toContain('dir2');
      expect(dirs).not.toContain('top.md');
    });

    it('should return empty array for non-existent path', () => {
      const root = makeRootNode();
      const dirs = TreeUtil.getChildDirs(root, 'nonexistent');
      expect(dirs).toEqual([]);
    });

    it('should return empty array for leaf node', () => {
      const root = makeRootNode();
      const notes = [makeNote('note.md')];
      const tree = TreeUtil.parse(root, notes);

      const dirs = TreeUtil.getChildDirs(tree, 'note.md');
      expect(dirs).toEqual([]);
    });

    it('should return nested child dirs', () => {
      const root = makeRootNode();
      const notes = [
        makeNote('parent/child1/a.md'),
        makeNote('parent/child2/b.md'),
      ];
      const tree = TreeUtil.parse(root, notes);

      const dirs = TreeUtil.getChildDirs(tree, 'parent');
      expect(dirs).toContain('child1');
      expect(dirs).toContain('child2');
    });
  });
});
