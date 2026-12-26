# Git Setup Commands

Run these commands in order to initialize the repo and push to GitHub:

```bash
# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: 36 offline browser games

- Complete game collection with launcher
- Design documents in ideas/
- Static audit tool
- Progress tracking

Co-Authored-By: Claude Code <noreply@anthropic.com>"

# Add remote origin
git remote add origin https://github.com/rajeshwardongare/local-games.git

# Rename branch to main
git branch -M main

# Push to GitHub
git push -u origin main
```

## Files Added

- `README.md` - Project overview and structure
- `.gitignore` - Standard ignore patterns
- All existing files: `index.html`, `PROGRESS.md`, `CLAUDE.md`, `ideas/`, `projects/`, `tools/`