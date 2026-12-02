# CMS Staff Accounts

Sign in with your username and password. Usernames are case-insensitive, and the CMS shows them as written in the staff file. The `brands` setting lets you give each account access to CEO SUITE, Work Wise or both.

| Role | Usernames | Access |
| --- | --- | --- |
| `super` | `S-SuperAdmin01`, `S-SuperAdmin02` | Edit, stage and publish. Can view all Git commits for assigned brands in GitHub mode. |
| `seo` | `SEO-User01`, `SEO-User02`, `SEO-User03` | Edit, stage and publish. Can view CMS deployment history. |
| `owner` | `O-Owner01`, `O-Owner02`, `O-Owner03` | Edit, stage and publish. Can view CMS deployment history. |
| `viewer` | `V-Viewer01`, `V-Viewer02`, `V-Viewer03` | View saved content, previews and CMS deployment history. |

## Add an account

1. From the project folder, install the CMS dependencies using Node 22.23.5.

   ```powershell
   npm ci --prefix admin
   ```

2. Generate a password hash in an interactive terminal. Use a different password for each account, with at least 14 characters and no more than 72 UTF-8 bytes. The terminal hides the password as you type.

   ```powershell
   npm --prefix admin run hash-password
   ```

3. Add an entry to the JSON array at the path set in `CMS_STAFF_FILE`. Replace the placeholder with the hash printed by the command. Set the role from the table and list only the brands this account needs. Use a unique username of up to 40 letters, numbers, underscores or hyphens, starting with a letter or number. The `auditId` appears in history. Use a unique lowercase ID starting with a letter or number and containing up to 40 letters, numbers or hyphens.

   ```json
   [
     {
       "username": "SEO-User01",
       "auditId": "seo-user01",
       "role": "seo",
       "brands": ["ceosuite", "workwise"],
       "passwordHash": "PASTE_THE_GENERATED_HASH_HERE"
     }
   ]
   ```

4. Validate the file. The command prints the number of accounts or explains what needs correcting. Pass an absolute path for a staff file in another folder.

   ```powershell
   npm --prefix admin run check-staff -- ./cms-staff.json
   ```

5. Restart the local CMS or update the `cms-staff.json` Secret File on the Render **CMS service** and redeploy that service. Share the sign-in details privately with the staff member. Keep the staff file and generated hashes in private storage outside Git.

To rename an account, change `username` and keep `auditId` so its history stays attributable. To reset a password, generate a new hash. To change access, update `role` or `brands`. To revoke access, remove the account. Apply any change by restarting the CMS. With persistent sessions enabled, account changes take effect on restart and a renamed, removed or password-reset account loses its previous session.

## Switch existing accounts to usernames

In each existing record, replace `email` with `username` and set an explicit `role`. Keep the original `auditId`, `passwordHash` and `brands` for accounts retaining their current access. Validate the new file before you apply it. The sign-in page accepts usernames. For existing email-only records, the staff member can temporarily enter their `auditId` as the username and use their existing password. An email-only record with no role keeps its existing SEO access until migrated.

## Run the CMS locally

Use your existing `admin/.env`, or copy `admin/.env.example` to `admin/.env` as a starting point. Set `CMS_STAFF_FILE` to your private account file and configure `CMS_SESSION_SECRET` with a fresh random value of at least 32 characters. For local testing without GitHub, set `CMS_STORAGE_MODE=disk` and point `CMS_DATA_DIR` to a new folder outside the checkout. Use a disposable repository when testing GitHub mode. [GitHub setup](../PROJECT-GUIDE.md#set-up-the-staff-editor)

```powershell
npm --prefix admin start
```

Open `/admin/` on the configured `CMS_ORIGIN`. The default local address is [http://localhost:3080/admin/](http://localhost:3080/admin/).

Production requires HTTPS. The CMS uses a secure, HTTP-only session cookie, checks the request origin and a CSRF token, and rotates the session ID after sign-in. Failed sign-ins use the same error for unknown usernames and incorrect passwords. The CMS limits repeated failures by IP address and username. [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) · [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
