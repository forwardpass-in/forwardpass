# ForwardPass security runbook (do in this order)

Legend: [CONSOLE] Firebase/Google Cloud/GitHub web UI · [REPO] code in this patch · [VERIFY] how to confirm it worked

## Step 0 — Check whether you were already hit (15 min)
1. [CONSOLE] Realtime Database → ⋮ → **Export JSON**. Run `python3 audit_export.py export.json` (security-tests.zip).
   Expect exactly ONE non-`user` role (yours) and no "payload-looking strings". Anything else = treat as compromised: remove the role in the console, then continue.
2. [CONSOLE] Authentication → Users: delete accounts you don't recognise.
3. [VERIFY] From any machine (the audit sandbox could not reach your domain):
   `curl -s -o /dev/null -w "%{http_code}\n" https://forwardpass.in/data/quiz_portal_firebase_bkp.json`  → 200 means the 34-user email list is public right now.

## Step 1 — Take the user backup off the internet (30 min)
The file `data/quiz_portal_firebase_bkp.json` holds 34 real emails and is tracked in a public repo and served by Pages.
1. Move it out of the repo (keep a private copy): `mv data/quiz_portal_firebase_bkp.json ~/private-backups/`
2. Purge it from git history:
   ```
   pip install git-filter-repo
   git filter-repo --path data/quiz_portal_firebase_bkp.json --invert-paths
   git push --force origin main
   ```
   Then ask GitHub Support to purge cached views of the old commits; forks/clones made earlier cannot be recalled.
3. Consider telling the affected users that their email addresses were publicly accessible.
4. [REPO] this patch already stops `data/` from being deployed and git-ignores backups/exports/keys going forward.

## Step 2 — Stop anyone becoming admin (the critical bug) (30 min)
Today any registered user can write `users/<their uid>/role = "admin"` straight to the database, then edit all quizzes/resources/settings and read every user's email.
1. [REPO] Deploy this patch (site code): the browser no longer assigns roles, escapes output, validates the file viewer.
2. [CONSOLE] Realtime Database → Rules → paste `data/firebase_rules.txt` → **Rules Playground** quick checks, then **Publish**.
   Deploy the site and publish the rules in the same session.
3. From now on admins are promoted ONLY in the console: Data → users → `<uid>` → role → `"admin"`. Your existing admin keeps working (the rules allow an unchanged role).
4. [VERIFY] Log in as a normal test user and run in DevTools console:
   `firebase.database().ref('users/'+firebase.auth().currentUser.uid+'/role').set('admin')` → must fail with PERMISSION_DENIED.
5. Delete the `allowed_admins` node from the database (no longer used; it was public).

## Step 3 — Firebase Authentication settings (10 min) [CONSOLE]
* Authentication → Sign-in method: keep **Email/Password** only. **Keep Anonymous DISABLED.**
* Settings → *User actions*: enable **Email enumeration protection**.
* Settings → *Authorized domains*: only `forwardpass.in` (+ `www`); remove `localhost` and unused hosts.
* Settings → *Password policy*: minimum 8, require upper/lower/number (enforce on sign-up).
* Templates: set the sender name/subject to ForwardPass (the old "Quiz Portal" text is user-visible in emails).
* Your admin account: use a long unique password; if you can upgrade to Identity Platform, enable TOTP MFA for it.

## Step 4 — Restrict the API key (10 min) [CONSOLE]
The key in `js/firebase-config.js` is public by design, but should be locked to your site.
Google Cloud Console → APIs & Services → Credentials → "Browser key" (AIzaSyBugi…):
* Application restrictions → **Websites** → `https://forwardpass.in/*`, `https://www.forwardpass.in/*`.
* API restrictions → restrict to: Identity Toolkit API, Token Service API, Firebase App Check API (and Cloud Storage for Firebase if used).
* Use a separate key for local testing; never add `localhost` to the production key.

## Step 5 — App Check enforcement (15 min) [CONSOLE]
You already send App Check tokens. Make the server require them:
Firebase Console → App Check → **Realtime Database → Enforce** (and **Storage → Enforce**; Authentication if listed).
Check the "verified requests" percentage first; enforce when it is ~100%. Also restrict the reCAPTCHA v3 key to your domains (reCAPTCHA admin → Settings → Domains).

## Step 6 — Real login gate for study files (1–2 h)
Problem: 9 resource links in your database point at `resources_dir/…` and 6 at `code_workspace/…`, which GitHub Pages serves to everyone. The "login required" setting cannot protect them, and several are copyrighted books.
1. [CONSOLE] Storage → upload the PDFs into `resources_dir/` → Rules → paste `data/storage.rules` → Publish.
2. In the admin UI change each link to `view_resource.html?file=<name>.pdf` (the viewer now validates the name and only follows Firebase Storage URLs).
3. [REPO] In `.github/workflows/pages.yml` uncomment `--exclude='resources_dir'`, then `git rm -r resources_dir` and purge history if you want the copyrighted PDFs gone (`git filter-repo --path resources_dir --invert-paths`).
4. Colab notebooks in `code_workspace/` are fine to stay public if you intend that; they contained no secrets (scanned).

## Step 7 — GitHub account & repo (10 min) [CONSOLE]
* Account: 2FA with an authenticator app/passkey.
* Repo → Settings → Code security: enable **Secret scanning + Push protection**, **Dependabot alerts**.
* Branches → protect `main` (require pull request, block force pushes after Step 1).
* Actions → General → "Read repository contents" default permission (the workflow already requests least privilege). Consider pinning actions to commit SHAs.

## Step 8 — Optional: Content-Security-Policy (test first!)
Add to each page `<head>` only after testing every flow (login, favourites, quiz, file viewer) with DevTools open; a missing origin will break the site.
```
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline' https://www.gstatic.com https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://*.firebasedatabase.app wss://*.firebasedatabase.app https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firebaseappcheck.googleapis.com https://firebasestorage.googleapis.com https://www.google.com; frame-src https://www.google.com https://quizportal-d0eff.firebaseapp.com; object-src 'none'; base-uri 'self'; form-action 'self'">
```
`'unsafe-inline'` is needed while pages use inline `onclick` handlers; removing them (use `addEventListener`) is the long-term fix.

## Step 9 — Keep it secure
* Run `node attack.js data/firebase_rules.txt` (security-tests.zip, uses `targaryen`) before publishing any rules change. It has 53 checks incl. regression of legitimate flows.
* Firebase Console → Realtime Database → Usage and Google Cloud → Billing budget alerts, to notice abuse early.
* Re-run `audit_export.py` on a fresh export monthly.

## What was verified and what was not
Verified: rules behaviour (targaryen simulator, 53 checks, 13 failing before → 0 after, legitimate flows pass); injection fixes (5 real pages fed malicious DB content, 50 injected elements before → 0 after); no secrets in the working tree or the 30-commit history.
Not verifiable from here: your live Firebase console state (published rules, App Check enforcement, Storage rules, API-key restrictions), whether the backup URL is currently live, and the Firebase emulator (targaryen is a simulator; do a Rules Playground pass before publishing).
