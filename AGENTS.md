---
description: Verify, commit, and push code changes to the remote branch after each editing task.
---

# Git Workflow

- After finishing code edits, run the relevant checks for the touched area first (e.g., for `frontend/`: `npm.cmd run lint`, `node --test tests/*.test.mjs`, and `vite build` when appropriate).
- Once checks pass, check `git status`, stage only the intended changes for the task (never commit `.env`, credentials, or unrelated local files), commit with a clear message, and push directly to the tracked remote branch (`origin main`).
- If checks fail or a push is rejected (e.g., non-fast-forward), stop and report the issue rather than force-pushing or rewriting history.
- Include the commit hash and push result in your response.
