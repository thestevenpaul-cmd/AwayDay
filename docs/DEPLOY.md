# Update AwayDay from VS Code

1. Install Git for Windows from https://git-scm.com/download/win and restart VS Code. Extract the ZIP outside the repository, for example to Downloads/AwayDay-2.1. Open the extracted folder in Explorer to confirm index.html and tools are directly inside.
2. In VS Code press Ctrl+Shift+P and run Git: Clone. Enter https://github.com/thestevenpaul-cmd/AwayDay.git and choose an empty parent directory. Open the clone. Use a fresh clone to avoid overwriting any work. Check Settings > Pages in GitHub. This guide assumes your publishing source is the default branch and / (root).
3. In VS Code open Terminal > New Terminal and select Git Bash from the dropdown next to the plus. If the terminal is PowerShell, use the dropdown to start a new Git Bash terminal.
4. Run the following line. If you extracted elsewhere, type bash and a space, then drag tools/upgrade.sh from File Explorer into the terminal instead.

```bash
bash "$HOME/Downloads/AwayDay-2.1/tools/upgrade.sh"
```

5. The helper checks the origin, clean working tree and the release HTML checksum. It stages the release in the root and removes the old tracked AwayDay-2.0 directory only if corresponding release paths exist. It leaves unrelated paths alone. Inspect the staged diff carefully for any custom edits in the old folder. Stop on errors. The helper neither pushes nor changes remote settings.
6. In Source Control (Ctrl+Shift+G), confirm the root README, index.html, .github/workflows/checks.yml, src, docs and tests are staged. The old folder may appear as deletions or renames. Commit with the message below. If Git asks for your identity, run git config user.name "Steven Paul" and git config user.email "YOUR_GITHUB_EMAIL" using your own verified email or GitHub noreply address.
7. Choose Source Control > ... > Push and sign in when prompted. If the branch is protected, use a feature branch and pull request. Do not force-push. Check Actions for both the Pages deployment and AwayDay checks.

```text
Release AwayDay 2.1: flatten project layout, score hotel moves and support guest groups
```

## On GitHub

In the repository's About gear set Website to https://thestevenpaul-cmd.github.io/AwayDay/ and Description to "EURO 2028 travel planner comparing match attendance, hotel changes and travel time under a personal budget." Suggested topics include javascript, dynamic-programming, operations-research, itinerary-planner, travel-planning and github-pages.

After checks pass, open Releases > Draft a new release. Create tag v2.1.0 on the new commit, use AwayDay 2.1 as title and paste docs/RELEASE-2.1.md. Attach the standalone HTML and ZIP as release assets. Publish. Keep older commits unchanged.

If using the manual route, copy the extracted contents including .github to the root of the clean clone, then review and remove only the duplicated AwayDay-2.0 directory. Stage the intended changes in Source Control. Keep .git and existing unrelated files.

For subsequent development, work in src, run python build.py and refresh SHA256SUMS with sha256sum index.html > SHA256SUMS from Git Bash. Run the tests before committing each meaningful change. Example: fix: preserve recorded payers when editing guest count.
