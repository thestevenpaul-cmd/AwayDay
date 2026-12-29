# Updating AwayDay from VS Code

Open the existing clone and use Git Bash. Start with a clean working tree on main and run `git pull --ff-only`. For release 2.1.1, download the patch outside the repository, run `git apply --check /path/to/AwayDay-2.1.1.patch` and then `git apply --index /path/to/AwayDay-2.1.1.patch`. Review the staged changes in Source Control, commit and push. Check GitHub Actions and the Pages deployment. The workflow uses Ubuntu 24.04.

## On GitHub

In the repository's About gear set Website to https://thestevenpaul-cmd.github.io/AwayDay/ and Description to "EURO 2028 travel planner comparing match attendance, hotel changes and travel time under a personal budget." Suggested topics include javascript, dynamic-programming, operations-research, itinerary-planner, travel-planning and github-pages.

After checks pass, open Releases > Draft a new release. Create tag v2.1.1 on the new commit, use AwayDay 2.1.1 as title and paste the 2.1.1 entry from docs/HISTORY.md. Attach the standalone HTML and ZIP as release assets. Publish. Keep older commits unchanged.

For subsequent development, work in src, run python build.py and refresh SHA256SUMS with sha256sum index.html > SHA256SUMS from Git Bash. Run the tests before committing each meaningful change. Example: fix: preserve recorded payers when editing guest count.
