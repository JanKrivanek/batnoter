# Test Generation Research

## Project Overview
- **Path**: `C:\src\batnoter`
- **Language**: TypeScript / React 17
- **Framework**: React 17.0.2 with Redux Toolkit, MUI 5, React Router 6
- **Test Framework**: Jest (via react-scripts 5) + React Testing Library (`@testing-library/react` v9, `@testing-library/jest-dom` v4, `@testing-library/user-event` v7)
- **State Management**: Redux Toolkit with async thunks
- **UI Library**: MUI 5 (Material UI) with Emotion CSS-in-JS

## Coverage Baseline
- **Initial Line Coverage**: 53% (344/649 lines)
- **Initial Branch Coverage**: 40.6% (112/276 branches)
- **Strategy**: broad (line coverage < 60%)
- **Existing Test Count**: 1 test in 1 file (`App.test.tsx`)

### Per-File Coverage

| File | Line Coverage | Branch Coverage | Priority |
|------|--------------|-----------------|----------|
| `src\App.tsx` | 100% (8/8) | 50% (2/4) | Low - well covered |
| `src\index.tsx` | 0% (0/2) | N/A | Skip - entry point |
| `src\serviceWorker.ts` | 0% (0/39) | 0% (0/32) | Medium - boilerplate |
| `src\setupProxy.js` | 0% (0/3) | N/A | Skip - config |
| `src\api\api.tsx` | 88.3% (53/60) | 73.5% (25/34) | Medium - mostly covered |
| `src\app\hooks.ts` | 100% (2/2) | N/A | Skip - simple wrappers |
| `src\app\store.ts` | 100% (1/1) | N/A | Skip - config |
| `src\components\404.tsx` | 100% (4/4) | N/A | Skip - well covered |
| `src\components\AppBar.tsx` | 72.2% (13/18) | 42.9% (6/14) | Medium |
| `src\components\AppDrawer.tsx` | 64.9% (24/37) | 56.2% (9/16) | Medium |
| `src\components\ConfirmDialog.tsx` | 100% (5/5) | N/A | Skip - well covered |
| `src\components\Editor.tsx` | 8% (7/88) | 0% (0/37) | **HIGH** |
| `src\components\Finder.tsx` | 8.8% (3/34) | 0% (0/9) | **HIGH** |
| `src\components\Login.tsx` | 73.3% (11/15) | 66.7% (4/6) | Medium |
| `src\components\Main.tsx` | 75% (21/28) | 72.7% (8/11) | Low |
| `src\components\NoteCard.tsx` | 100% (9/9) | 100% (4/4) | Skip - well covered |
| `src\components\RepoSelectDialog.tsx` | 7.7% (2/26) | 0% (0/16) | **HIGH** |
| `src\components\RepoSetupDialog.tsx` | 18.2% (4/22) | 0% (0/6) | **HIGH** |
| `src\components\Settings.tsx` | 25% (1/4) | 0% (0/4) | **HIGH** |
| `src\components\StyledTreeItem.tsx` | 57.1% (4/7) | 50% (1/2) | Medium |
| `src\components\Viewer.tsx` | 10% (4/40) | 0% (0/19) | **HIGH** |
| `src\components\lib\CustomReactMarkdown.tsx` | 33.3% (2/6) | 0% (0/4) | Medium |
| `src\components\lib\RequireAuth.tsx` | 100% (4/4) | 100% (2/2) | Skip - well covered |
| `src\reducer\common.ts` | N/A | N/A | Skip - types only |
| `src\reducer\noteSlice.tsx` | 74.3% (55/74) | 0% (0/4) | Medium |
| `src\reducer\preferenceSlice.tsx` | 84.6% (22/26) | N/A | Low |
| `src\reducer\userSlice.tsx` | 94.4% (17/18) | N/A | Low |
| `src\util\TreeUtil.ts` | 100% (39/39) | 97.3% (36/37) | Skip - well covered |
| `src\util\util.ts` | 96.7% (29/30) | 100% (15/15) | Skip - well covered |

## Build & Test Commands
- **Build**: `npx tsc --noEmit`
- **Test**: `npx react-scripts test --watchAll=false --ci --maxWorkers=1`
- **Lint**: `eslint src/**/*.tsx`
- **Start**: `react-scripts start`

## Project Structure
- **Source**: `src/`
  - `src/api/` — API client functions (fetch-based HTTP calls)
  - `src/app/` — Redux store config and typed hooks
  - `src/components/` — React UI components (14 components)
  - `src/components/lib/` — Shared lib components (CustomReactMarkdown, RequireAuth)
  - `src/reducer/` — Redux slices (user, notes, preference) with async thunks
  - `src/util/` — Pure utility functions (TreeUtil, util)
  - `src/assets/` — Static assets (404.png)
- **Tests**: `src/App.test.tsx` (only 1 test file exists)
- **Coverage**: `coverage/` (lcov, clover XML from prior run)

## Files to Test

### High Priority (0-20% coverage, significant logic)

| File | Classes/Functions | Testability | Notes |
|------|-------------------|-------------|-------|
| `src/components/Editor.tsx` (8% lines, 0% branches) | `Editor` component, `isLoading`, `isGetNoteLoading`, `isFailed`, `VALID_DIR_PATH_REGEX`, `VALID_FILENAME_REGEX` | Medium | Complex form with path autocomplete, validation (2 regex), create vs edit modes, async save. 88 lines uncovered. Most impactful file to test. |
| `src/components/Viewer.tsx` (10% lines, 0% branches) | `Viewer` component, `isLoading`, `isGetNoteLoading`, `isFailed` | Medium | Note display with breadcrumbs, delete confirmation, markdown rendering. 36 lines uncovered. |
| `src/components/Finder.tsx` (8.8% lines, 0% branches) | `Finder` component | Medium | Note listing masonry layout, filtering dirs, CRUD operations. 31 lines uncovered. |
| `src/components/RepoSelectDialog.tsx` (7.7% lines, 0% branches) | `RepoSelectDialog` component | Medium | Repo dropdown, visibility warning, async save, profile refresh. 24 lines uncovered. |
| `src/components/RepoSetupDialog.tsx` (18.2% lines, 0% branches) | `RepoSetupDialog` component | Medium | Auto-setup vs manual repo selection, error handling. 18 lines uncovered. |
| `src/components/Settings.tsx` (25% lines, 0% branches) | `Settings` component | High | User profile display, repo info, dialog trigger. Simple presentational. 3 lines uncovered. |

### Medium Priority (30-75% coverage or simpler logic)

| File | Classes/Functions | Testability | Notes |
|------|-------------------|-------------|-------|
| `src/components/AppDrawer.tsx` (64.9% lines, 56.2% branches) | `AppDrawer` component, `getAllSubpath`, `handleNodeSelect`, `handleCreate`, `handleEdit`, `handleDelete`, `renderTree` | Medium | Tree view navigation, CRUD handlers. Missing: delete, create, edit handlers + some rendering paths. |
| `src/components/AppBar.tsx` (72.2% lines, 42.9% branches) | `AppBar`, `AppBarLink` components | Medium | Theme toggle, user menu, login/logout visibility. Missing: menu interactions, theme toggle. |
| `src/reducer/noteSlice.tsx` (74.3% lines, 0% branches) | 6 async thunks (`searchNotesAsync`, `getNotesTreeAsync`, `getNotesAsync`, `getNoteAsync`, `saveNoteAsync`, `deleteNoteAsync`), `resetStatus`, selectors | Medium | Complex state with caching conditionals. Line coverage decent but 0% branch coverage — conditional thunk execution (`getNotesAsync`, `getNoteAsync`) is untested. |
| `src/components/Login.tsx` (73.3% lines, 66.7% branches) | `Login` component | Medium | OAuth flow, token retrieval, profile loading. Missing: error paths, loading states. |
| `src/components/lib/CustomReactMarkdown.tsx` (33.3% lines, 0% branches) | `CustomReactMarkdown` component | Medium | Markdown rendering, code copy button, theme-aware styling. |
| `src/components/StyledTreeItem.tsx` (57.1% lines, 50% branches) | `StyledTreeItem` component | Medium | Styled tree item with hover action buttons. |
| `src/serviceWorker.ts` (0% lines, 0% branches) | `register`, `unregister`, `Config` | Medium | PWA service worker, requires mocking navigator/fetch. Standard CRA boilerplate — deprioritize. |

### Low Priority / Skip

| File | Reason |
|------|--------|
| `src/App.tsx` | 100% line coverage, only minor branch gap (50%) |
| `src/index.tsx` | Entry point, not unit-testable |
| `src/setupProxy.js` | Dev proxy config, 3 lines |
| `src/setupTests.tsx` | Test configuration file |
| `src/app/store.ts` | 100% covered, pure configuration |
| `src/app/hooks.ts` | 100% covered, one-liner wrappers |
| `src/reducer/common.ts` | Type/enum definitions only |
| `src/reducer/userSlice.tsx` | 94.4% covered, simple |
| `src/reducer/preferenceSlice.tsx` | 84.6% covered, straightforward |
| `src/components/404.tsx` | 100% covered |
| `src/components/ConfirmDialog.tsx` | 100% covered |
| `src/components/NoteCard.tsx` | 100% line + 100% branch coverage |
| `src/components/lib/RequireAuth.tsx` | 100% covered |
| `src/components/Main.tsx` | 75% covered, mostly orchestration |
| `src/util/TreeUtil.ts` | 100% line, 97.3% branch coverage |
| `src/util/util.ts` | 96.7% line, 100% branch coverage |

## Existing Tests
- **`src/App.test.tsx`** — Single smoke test: renders the App component wrapped in Redux Provider, asserts "BATNOTER" text is present. Very basic snapshot-level test.
- No other test files exist in the entire project.

## Existing Test Projects
This is a single-project React app (no monorepo). Testing infrastructure is built into `react-scripts`:
- **Test runner**: Jest (bundled with react-scripts 5.0.0)
- **Test library**: `@testing-library/react` v9.5.0
- **DOM matchers**: `@testing-library/jest-dom` v4.2.4
- **User events**: `@testing-library/user-event` v7.2.1
- **Setup file**: `src/setupTests.tsx` — imports jest-dom matchers and mocks `react-markdown` + `remark-gfm`

## Testing Patterns

### Discovered from existing test (`App.test.tsx`):
1. Components using Redux must be wrapped in `<Provider store={store}>`
2. Uses `@testing-library/react` `render` and queries (e.g., `getByText`)
3. Uses `jest-dom` matchers (e.g., `toBeInTheDocument()`)
4. Test file naming: `*.test.tsx` co-located with source

### Required mocking patterns for new tests:
1. **Redux store**: Wrap components in `<Provider store={store}>` — either use real store or `configureStore` with mock reducers
2. **React Router**: Components use `useNavigate`, `useSearchParams`, `useLocation` — wrap in `<MemoryRouter>` or `<BrowserRouter>`
3. **MUI Modal Provider**: `Viewer`, `AppDrawer`, `Finder` use `useModal()` from `mui-modal-provider` — wrap in `<ModalProvider>`
4. **react-markdown**: Already mocked in `setupTests.tsx` (returns children as-is)
5. **remark-gfm**: Already mocked in `setupTests.tsx`
6. **react-markdown-editor-lite**: `Editor` uses `MDEditor` — needs mocking
7. **fetch API**: `api.tsx` functions use `global.fetch` — mock with `jest.fn()` or `jest.spyOn(global, 'fetch')`
8. **localStorage**: Used in `api.tsx` (`getHeaders`, `getToken`) and `userSlice.tsx` (`userLogout`) — mock with `jest.spyOn(Storage.prototype, ...)`
9. **MUI TreeView/TreeItem**: `AppDrawer` uses `@mui/lab` TreeView — may need specific test setup

### Recommended test wrapper helper:
```tsx
// Test utility: wrap component with all needed providers
import { configureStore } from '@reduxjs/toolkit';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import ModalProvider from 'mui-modal-provider';

function renderWithProviders(ui, { preloadedState, route = '/', ...options } = {}) {
  const store = configureStore({
    reducer: { user: userReducer, notes: noteReducer, preference: preferenceReducer },
    preloadedState
  });
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>
        <ModalProvider>{ui}</ModalProvider>
      </MemoryRouter>
    </Provider>,
    options
  );
}
```

## Source File Dependency Map

```
App.tsx
  ├─ Main.tsx (router + layout)
  │   ├─ AppBar.tsx (navigation, theme toggle, user menu)
  │   ├─ AppDrawer.tsx (file tree navigation)
  │   │   └─ StyledTreeItem.tsx (tree node rendering)
  │   ├─ Login.tsx (OAuth flow)
  │   ├─ Editor.tsx (note create/edit form)
  │   │   └─ CustomReactMarkdown.tsx (preview rendering)
  │   ├─ Viewer.tsx (note display)
  │   │   └─ CustomReactMarkdown.tsx
  │   ├─ Finder.tsx (note listing)
  │   │   └─ NoteCard.tsx (note card)
  │   ├─ Settings.tsx (user settings)
  │   │   └─ RepoSelectDialog.tsx
  │   ├─ RepoSetupDialog.tsx (first-time setup)
  │   │   └─ RepoSelectDialog.tsx
  │   ├─ 404.tsx (error page)
  │   └─ RequireAuth.tsx (auth guard)
  │
  ├─ Redux Store (app/store.ts)
  │   ├─ noteSlice.tsx → api.tsx, TreeUtil.ts
  │   ├─ userSlice.tsx → api.tsx
  │   └─ preferenceSlice.tsx → api.tsx
  │
  └─ Utilities
      ├─ util.ts (path/string helpers)
      └─ TreeUtil.ts (tree data structure)
```

## Recommendations

### Priority Order for Test Generation

**Phase 1 — Highest Impact (0-20% coverage, most logic):**
1. **`Editor.tsx`** — Largest uncovered file (81 lines). Test form validation (regex), create vs edit mode, path autocomplete, save flow, error handling.
2. **`Viewer.tsx`** — Second largest gap (36 lines). Test note loading, breadcrumb rendering, delete flow, error states.
3. **`Finder.tsx`** — Test note listing, filtering directories, delete/edit/view navigation.
4. **`RepoSelectDialog.tsx`** — Test repo dropdown, visibility warning, save operation.
5. **`RepoSetupDialog.tsx`** — Test auto-setup, manual selection, error handling.
6. **`Settings.tsx`** — Simple: test user info display, change repo button.

**Phase 2 — Medium Coverage Gaps:**
7. **`noteSlice.tsx`** — Test conditional thunk execution (caching), all pending/fulfilled/rejected state transitions. Focus on 0% branch coverage.
8. **`AppDrawer.tsx`** — Test tree rendering, node selection, CRUD handlers.
9. **`AppBar.tsx`** — Test theme toggle, menu interactions, auth-dependent rendering.
10. **`CustomReactMarkdown.tsx`** — Test markdown rendering, code copy button.
11. **`Login.tsx`** — Test OAuth redirect, token handling, profile fetch.

**Phase 3 — Minor Gaps (optional):**
12. `StyledTreeItem.tsx` — Hover action buttons
13. `App.tsx` — Branch coverage gap (theme mode switching)

### Concerns and Blockers
- **Older library versions**: `@testing-library/react` v9 and `@testing-library/user-event` v7 are quite old. Some newer testing patterns (e.g., `userEvent.setup()`) won't be available. Use `fireEvent` for interactions instead.
- **`react-markdown-editor-lite`**: The `MDEditor` component in `Editor.tsx` will need mocking since it's a complex third-party widget.
- **MUI Lab deprecation**: `@mui/lab` TreeView is used — test imports may need care.
- **All components depend on Redux + Router**: Every component test needs the wrapper utility with Provider + MemoryRouter + ModalProvider.
- **Async thunks with `condition`**: `getNotesAsync` and `getNoteAsync` have conditional execution logic that checks Redux state via `TreeUtil.searchNode` — needs careful store preloading to test both cached and uncached paths.
- **localStorage coupling**: The API layer reads tokens from localStorage — tests should mock `localStorage.getItem/setItem/removeItem`.
