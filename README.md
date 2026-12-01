# The Shattered Crown of Eldoria

Mobile mazing tower defense. `index.html` is the game; `api/` holds two small Vercel Functions that save each player's progress to Vercel Blob. Without the API the game still works and saves in the browser only.

## Beginner deploy guide (about 20 minutes, all free tiers)
Screen labels may differ slightly as GitHub and Vercel update their sites.

### Part 1: Accounts
1. Create a GitHub account at github.com/signup.
2. Create a Vercel account at vercel.com/signup and choose "Continue with GitHub".

### Part 2: Put the files on GitHub
1. Unzip eldoria-deploy.zip on your computer.
2. On github.com click the "+" (top right), then "New repository".
3. Name it `eldoria`. Public or Private both work. Do NOT tick "Add a README". Click "Create repository".
4. On the empty repo page click the "uploading an existing file" link.
5. Open the unzipped folder, select everything INSIDE it (index.html, package.json, README.md, and the api folder) and drag it into the browser. Use Chrome or Edge on a computer so the api folder uploads too.
6. Click "Commit changes".
7. Check: the repo's top level shows index.html, package.json and an api folder (with _lib.js, load.js, save.js inside). If you see one folder named eldoria-deploy instead, the files went one level too deep: re-upload from inside it.

### Part 3: Deploy on Vercel
1. On vercel.com click "Add New..." then "Project".
2. Under "Import Git Repository" find `eldoria` and click "Import". If it is missing, click "Adjust GitHub App Permissions" and allow that repo.
3. Set Framework Preset to "Other". Leave Build Command, Output Directory and Install Command empty.
4. Click "Deploy" and wait about a minute. Open the address it gives you (like eldoria-abc.vercel.app). The game should load. Cloud save will not work yet.

### Part 4: Add Blob storage
1. Open your project in Vercel and click the "Storage" tab.
2. Click "Create" (or "Create Database"), choose "Blob", and click Continue.
3. Name it `eldoria-saves`, choose Public access, and create it.
4. When asked, connect it to the `eldoria` project for all environments.
5. Check: Settings > Environment Variables now lists BLOB_READ_WRITE_TOKEN.

### Part 5: Add your secret
1. Make a long random string of 40+ letters and numbers. Mac/Linux: run `openssl rand -hex 32` in Terminal. Windows PowerShell: `-join ((48..57)+(97..122) | Get-Random -Count 40 | % {[char]$_})`. Or use a password manager.
2. Save it somewhere safe. Never put it in GitHub.
3. Vercel: Settings > Environment Variables. Key: `SAVE_SECRET`. Value: your string. Tick all environments. Click Save.
4. Do not change it later, or old saves become unreachable.

### Part 6: Redeploy so the settings apply
1. Open the "Deployments" tab.
2. Click the "..." beside the newest deployment, then "Redeploy", then confirm.

### Part 7: Test it
1. Open your game address. On the level screen use "Save online": type a name (3-20 letters/numbers) and a password (6+ characters), then "Sign in or create". It should say "Signed in. Progress synced."
2. Win level 1. Level 2 unlocks.
3. Open the same address in another browser or a private window, sign in with the same name and password. Level 2 should be unlocked there too.
4. Optional: Vercel > Storage > your Blob store > Browser shows a file under `saves/`.

### Troubleshooting
- "Server is missing SAVE_SECRET": redo Part 5, then Part 6.
- "Cloud save unavailable": confirm Part 4 is connected, you redeployed, then check Deployments > latest > Logs.
- 404 on /api/load: the api folder is in the wrong place (see Part 2 step 7).
- "Wrong password for this name": the name already exists with a different password. Pick another name.
- Updating the game later: edit or re-upload files on GitHub and Vercel redeploys automatically.

## Features
Flying enemies from level 8, surprise enemy types (healers, shield-bearers, splitters) on some levels, Tier 3 upgrade branches, 3 stars per level (lives left), endless mode, path-length preview, early-call gold bonus, creature and tower art, and story dialogue.

## Updating an existing deployment
Re-upload `index.html` and the three files in `api/` to GitHub (Add file > Upload files, same names overwrite). Vercel redeploys on its own. Accounts made with the older PIN version will not work (the password hashing changed); just create a new name.

## How saving works
- The server turns name + password into an unguessable file path and a password hash using SAVE_SECRET.
- Each player name is its own save: highest level cleared, stars per level and best endless wave. Every value can only go up.
- Not real account security: short password, no rate limiting, and a client-side game can be edited by its player.
