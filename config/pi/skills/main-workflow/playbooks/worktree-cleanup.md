# Worktree cleanup

Use only for task-created or explicitly approved disposable worktrees.

1. List candidate worktrees, branches, owners, active processes, and modification state.
2. Prove each candidate is merged, inactive, clean, and safe to remove.
3. Preserve primary checkouts, unmerged work, uncommitted changes, and unknown owners.
4. Present the exact removal plan when any candidate was not created by this task.
5. Remove only approved linked worktrees with Git's worktree commands.
6. Verify the remaining worktrees and preserved source state.

Never delete by a broad path or branch-name match. Do not remove live T3 or Pi worktrees. No simulator or cache deletion is implied by this playbook.
