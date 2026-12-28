# Deploying AwayDay on GitHub Pages

The finished index.html is self-contained. It can be published from a public repository on GitHub Free. No build service or secrets are required.

1. Sign in at [GitHub](https://github.com/new). Choose your personal account as Owner. Name your repository `awayday`, select **Public** and initialise a README to create the default branch. Click **Create repository**.
2. Extract the release ZIP on your computer. In the repository use **Add file → Upload files**. Drag **index.html** from the extracted folder. Commit it to the main branch. Check that index.html appears alongside README.md on the Code page. Do not upload the ZIP itself.
3. Select **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**. Select **main** and **/ (root)**, then click **Save**. If your default branch has another name, select the branch with index.html.
4. Open **Actions** and wait for the Pages deployment to finish. Return to Settings → Pages and open the displayed site. The usual address is https://YOUR-USERNAME.github.io/awayday/ with your actual account name.
5. Test the published page in a private window. Open the sample, inspect a city map and download the PDF. A blank trip library is normal on a new origin.

## Publishing the source as a portfolio

For a reviewable repository upload the contents of the extracted project folder, preserving the subdirectories, in place of the single-file upload. Keep index.html at the top level. Include build.py, src, assets, vendor, docs, tests and README.md. The optional empty .nojekyll file tells Pages to serve static files directly. Never upload a previous settings.env.

## Updates and troubleshooting

Rebuild after source changes and upload the replacement index.html to the publishing branch. Check the latest deployment on Actions. If you see a 404, check the repository name, branch, folder, filename case and publication status. Use Ctrl+F5 after an update. An organisation may disable Pages. On GitHub Free a personal public repository is the simplest option.

[Create a Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) · [Choose a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
