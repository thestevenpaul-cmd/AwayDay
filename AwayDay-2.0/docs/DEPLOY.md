# Updating the existing GitHub Pages site

1. Extract AwayDay-2.0.zip on Windows. Double-click index.html and preview a sample trip.
2. Open https://github.com/thestevenpaul-cmd/AwayDay and check Settings > Pages. Use the branch and folder already configured for the live site. If they are main and / (root), open Code on main.
3. Choose Add file > Upload files. Drag the extracted index.html into the folder containing the existing index.html. Leave the name exactly index.html. GitHub should show a modification to that file.
4. To update the source too, upload the extracted src, vendor, assets, docs and tests folders along with README.md, NOTICE.md, SHA256SUMS and build.py, preserving their names. Keep any unrelated files, settings and custom domain. Never upload credentials.
5. Commit changes to the publishing branch. If your branch requires a pull request, merge that request. Check Actions for the Pages deployment.
6. Visit https://thestevenpaul-cmd.github.io/AwayDay/ and hard refresh with Ctrl+F5. Check About Steven for 2.0 and open the sample trip.

If a custom GitHub Actions workflow builds the site from source, include the changed source files in the same commit. The supplied index.html is self-contained for static hosting. No Python installation is needed to publish this file.
