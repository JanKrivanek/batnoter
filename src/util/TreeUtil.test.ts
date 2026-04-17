import { NoteResponsePayload, TreeNode } from '../reducer/noteSlice';
import TreeUtil from './TreeUtil';

const makeSeedTree = (): TreeNode => ({
  name: 'root',
  path: '',
  cached: false,
  is_dir: true,
});

const makeNote = (path: string, content = ''): NoteResponsePayload => ({
  sha: 'sha-' + path,
  path,
  content,
  size: content.length,
  is_dir: false,
});

describe('TreeUtil.parse', () => {
  it('builds tree from flat notes list', () => {
    const notes = [
      makeNote('folder/note1.md', '# Note 1'),
      makeNote('folder/note2.md', '# Note 2'),
    ];
    const tree = TreeUtil.parse(makeSeedTree(), notes);

    expect(tree.children).toHaveLength(1);
    const folder = tree.children![0];
    expect(folder.name).toBe('folder');
    expect(folder.is_dir).toBe(true);
    expect(folder.children).toHaveLength(2);
  });

  it('handles root-level notes', () => {
    const notes = [makeNote('root-note.md', 'content')];
    const tree = TreeUtil.parse(makeSeedTree(), notes);

    expect(tree.children).toHaveLength(1);
    expect(tree.children![0].name).toBe('root-note.md');
  });

  it('handles nested directory structure', () => {
    const notes = [makeNote('a/b/c/deep.md', 'deep')];
    const tree = TreeUtil.parse(makeSeedTree(), notes);

    const a = tree.children![0];
    expect(a.name).toBe('a');
    expect(a.is_dir).toBe(true);

    const b = a.children![0];
    expect(b.name).toBe('b');
    expect(b.is_dir).toBe(true);

    const c = b.children![0];
    expect(c.name).toBe('c');
    expect(c.is_dir).toBe(true);

    expect(c.children![0].name).toBe('deep.md');
  });

  it('sets cached flag based on cache parameter', () => {
    const notes = [makeNote('note.md', 'content')];
    const tree = TreeUtil.parse(makeSeedTree(), notes, true);

    expect(tree.children![0].cached).toBe(true);
  });

  it('marks cached as false when content is empty and no cache param', () => {
    const notes = [makeNote('note.md', '')];
    const tree = TreeUtil.parse(makeSeedTree(), notes);

    expect(tree.children![0].cached).toBe(false);
  });

  it('updates existing file node on re-parse', () => {
    const notes1 = [makeNote('note.md', 'v1')];
    const tree1 = TreeUtil.parse(makeSeedTree(), notes1);

    const notes2 = [{ ...makeNote('note.md', 'v2'), sha: 'sha-updated' }];
    const tree2 = TreeUtil.parse(tree1, notes2);

    expect(tree2.children).toHaveLength(1);
    expect(tree2.children![0].content).toBe('v2');
  });

  it('returns tree with no children for empty notes', () => {
    const tree = TreeUtil.parse(makeSeedTree(), []);
    expect(tree.children).toBeUndefined();
  });

  it('sorts directories before files', () => {
    const notes = [
      makeNote('z-file.md'),
      makeNote('a-dir/nested.md'),
    ];
    const tree = TreeUtil.parse(makeSeedTree(), notes);

    expect(tree.children![0].is_dir).toBe(true);
    expect(tree.children![0].name).toBe('a-dir');
    expect(tree.children![1].name).toBe('z-file.md');
  });
});

describe('TreeUtil.searchNode', () => {
  it('finds root node by empty path', () => {
    const tree = makeSeedTree();
    const result = TreeUtil.searchNode(tree, '');
    expect(result).toBe(tree);
  });

  it('finds nested file node', () => {
    const notes = [makeNote('folder/note.md', 'content')];
    const tree = TreeUtil.parse(makeSeedTree(), notes);

    const result = TreeUtil.searchNode(tree, 'folder/note.md');
    expect(result).not.toBeNull();
    expect(result!.name).toBe('note.md');
  });

  it('finds directory node', () => {
    const notes = [makeNote('folder/note.md')];
    const tree = TreeUtil.parse(makeSeedTree(), notes);

    const result = TreeUtil.searchNode(tree, 'folder');
    expect(result).not.toBeNull();
    expect(result!.is_dir).toBe(true);
  });

  it('returns null for non-existent path', () => {
    const tree = TreeUtil.parse(makeSeedTree(), [makeNote('a.md')]);
    expect(TreeUtil.searchNode(tree, 'nonexistent')).toBeNull();
  });

  it('returns null for leaf node without children', () => {
    const tree: TreeNode = { name: 'leaf', path: 'leaf.md', is_dir: false, cached: false };
    expect(TreeUtil.searchNode(tree, 'other')).toBeNull();
  });
});

describe('TreeUtil.deleteNode', () => {
  it('deletes a file node by path', () => {
    const notes = [makeNote('note1.md'), makeNote('note2.md')];
    const tree = TreeUtil.parse(makeSeedTree(), notes);

    TreeUtil.deleteNode(tree, 'note1.md');
    expect(tree.children).toHaveLength(1);
    expect(tree.children![0].name).toBe('note2.md');
  });

  it('deletes nested file and cleans up empty parent dirs', () => {
    const notes = [makeNote('folder/note.md')];
    const tree = TreeUtil.parse(makeSeedTree(), notes);

    TreeUtil.deleteNode(tree, 'folder/note.md');
    // empty parent folder should be removed
    expect(tree.children).toHaveLength(0);
  });

  it('does nothing when path not found', () => {
    const notes = [makeNote('note.md')];
    const tree = TreeUtil.parse(makeSeedTree(), notes);

    TreeUtil.deleteNode(tree, 'nonexistent.md');
    expect(tree.children).toHaveLength(1);
  });

  it('handles tree with no children', () => {
    const tree = makeSeedTree();
    // should not throw
    TreeUtil.deleteNode(tree, 'anything');
  });
});

describe('TreeUtil.getChildDirs', () => {
  it('returns child directory names', () => {
    const notes = [
      makeNote('parent/dir1/note.md'),
      makeNote('parent/dir2/note.md'),
      makeNote('parent/file.md'),
    ];
    const tree = TreeUtil.parse(makeSeedTree(), notes);

    const dirs = TreeUtil.getChildDirs(tree, 'parent');
    expect(dirs).toContain('dir1');
    expect(dirs).toContain('dir2');
    expect(dirs).not.toContain('file.md');
  });

  it('returns empty array for non-existent path', () => {
    const tree = makeSeedTree();
    expect(TreeUtil.getChildDirs(tree, 'nonexistent')).toEqual([]);
  });

  it('returns empty array for leaf node', () => {
    const notes = [makeNote('note.md')];
    const tree = TreeUtil.parse(makeSeedTree(), notes);
    expect(TreeUtil.getChildDirs(tree, 'note.md')).toEqual([]);
  });

  it('returns empty array when node has no directory children', () => {
    const notes = [makeNote('file1.md'), makeNote('file2.md')];
    const tree = TreeUtil.parse(makeSeedTree(), notes);
    expect(TreeUtil.getChildDirs(tree, '')).toEqual([]);
  });
});
