# Encrypted saves on your own drive

## Playing on more than one device now

Slayer… I Barely Know Her! uses your own synced folder. You can play and move saves without a game account or email address.

The suggested name for new files is `Slayer-Saves.slayer`. Keep your existing synced file where it is. Both the file picker and manual import accept older `.ravenfjord` files too. If you have to open a new download on an older build whose picker only shows the old extension, change the extension on a separate copy to `.ravenfjord`. Use matching game versions for transfers whenever possible.

1. Save a match. Open **Cloud saves** in the main menu, pause menu or save screen. Choose **Create a vault**. Pick a named slot or autosave. Choose whether to keep custom names and include the latest court wardrobe. These choices start unchecked on each new slot. Switching slots resets them unless you already linked that slot for automatic updates in this session. The match retains the equipment and perks in use when saved.
2. Use a unique password of at least 15 characters. Save the recovery key securely away from the file and re-enter it. Anyone with the file and either secret can open it. Losing both leaves no recovery route.
3. In a browser with the [local file picker](https://developer.mozilla.org/en-US/docs/Web/API/Window/showSaveFilePicker), choose **Save in synced folder** and select a new `.slayer` file inside a folder already synced on your computer. You can opt into automatic updates per slot. If using a browser without this feature, download a fresh encrypted copy and move it to your drive after saving.
4. Wait for the game to verify the file and for the drive app to finish syncing. On your other device open **Cloud saves → Unlock a vault**, choose the synced file or open a downloaded copy, and enter the vault password. Compare time and court with your local copies. Restore into an empty slot to keep both. Use **Load game** to play. Restoring a wardrobe replaces it, so check that option only if wanted.
5. For continued updates choose the synced file with the file picker, update the desired vault slot and opt into automatic writes. Imported downloads use manual transfers. The game checks the previous contents before writing and stops when the file has changed. Use **Stop automatic updates** to disconnect one slot while keeping the others linked. This cancels that slot’s automatic updates even if they are queued behind another tab or writing to a temporary file. Reconnecting the slot does not restart an old update. **Lock vault** stops all uncommitted updates and closes the vault. Once the browser starts committing a file, neither control can undo that write. Use one device at a time. Offline edits on two machines can still produce conflicting copies. Keep both files and restore into different slots.
6. **Use recovery key** unlocks without the password. **Change password** creates a new key and recovery key for the entire archive. Keep the old copy until the new one opens successfully. Old backups still use old secrets. Delete unwanted files with the drive provider, including backup history.
7. **Lock vault** releases the in-memory file and keys. Refreshing, leaving the page or hiding it for 15 minutes locks the vault too, including a password or recovery form left open. A new match started from the unlocked title stays in the same page. Other reloads need a fresh unlock. Ordinary local saves remain in this browser in clear text. Use a private browser profile on shared computers.

### Security boundary of the shipped file format

Browser Web Crypto generates a random 256-bit vault key. A password key derived with [PBKDF2-HMAC-SHA256 at 600,000 iterations](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) and a 128-bit random salt, and a separate random 256-bit recovery key, independently protect it. Each [AES-GCM operation](https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams) uses a fresh 96-bit random IV. The authenticated context binds the two wrappers to their vault ID and purpose and the payload to its header. Passwords and recovery keys are never written to browser storage. A strong password is essential because a stolen file can be tested offline.

Only a chosen save or autosave and optional court profile enter the archive. The private Continue slot, launch tickets, local game ID, browser preferences, settings, diagnostics and order logs stay out. The game creates no identity or tracking cookies, collects no email and requests no device location. [GitHub Pages logs visitor IP addresses for security](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection). This is separate from the game and cannot be disabled in its code. A synced drive provider can see file metadata. This design does not protect against a compromised browser, hostile code served on the same origin, malware, deletion or a provider replaying a complete older file. Treat files as personal game backups. Use only your own. No independent audit or real cross-provider sync timing test has been completed.

### Playing without the public host

A local package can play the full build without a connection. With Python 3 installed, run `python3 Slayer.pyz` in the folder containing the package. Visit [the local game](http://127.0.0.1:49287/) in a desktop browser, keep the terminal open and press Ctrl+C in it to stop. The launcher binds to this computer only and serves files from its own archive. It records no request log. The browser has separate storage here. Transfer a public match with an encrypted file and **Unlock a vault**. Turn off your drive's network connection too if you do not want that service to sync while playing. Wait for sync to finish before changing machines.

Like any Python program, run only an archive you trust. To make one from a checked-out revision with the project dependencies installed, use the following commands.

```sh
bun run build
python3 tools/offline.py ../Slayer.pyz
node tools/check-offline.mjs ../Slayer.pyz
```

The check uses an isolated Chrome session and stops its own local server afterwards. It blocks and fails on any game request outside the loopback origin. The public site and the local package do not share cookies, file handles or local storage.

With Playwright Firefox and WebKit installed, add `--travel` for a check across three browser engines. Each one uses its own disposable profile. Chrome saves a moving scout, Firefox unlocks the file with a password and saves again after playing on, then WebKit restores that later file with the recovery key. The check compares setup, tick, resources, crowns, units and pending scout orders. It checks each profile for cookies. No personal file or real cloud directory is involved.

```sh
node tools/check-offline.mjs ../Slayer.pyz --travel
```

Adding `--live` to that command runs the Chrome and WebKit steps on the public URL and Firefox on the local copy. This makes normal public game requests to GitHub Pages. The test allows only same-origin GET requests in each browser and passes the encrypted file locally. Any other request fails the test. Use matching local and published revisions.

### Checks

tests/vault.test.ts covers Web Crypto, invalid credentials, tampering, name omission, all 20 courts, preserving conflicts and storage failure. tests/vault.spec.ts moves a file into a fresh browser, recovers it, changes both secrets, restores and plays, then exercises automatic named saves and conflict refusal with an actual browser file. The test also holds the browser file lock in a second tab and checks that stopping a slot or locking the whole vault removes a waiting write before the other tab releases the lock. A manual update can still succeed after stopping a slot. The test substitutes origin-private storage for the native file chooser. It does not submit personal data to a cloud provider.

### Rehearse a save migration

Use only the generated fixtures from the following commands. Write them on the source revision, then switch to the candidate reader and use the same directory. Include `--flight` on both commands for a source with paid air units. Omit it on both to test the older naval and research cases.

```sh
bun tools/save-probes.ts write ../new-test-slots --flight
bun tools/save-probes.ts read ../new-test-slots --flight --vault
```

The optional reader makes a disposable archive in memory. It opens each file using both the password and the recovery key, restores it into a different slot and checks the result against the original simulation at load and after 100 ticks. It also checks that the test player’s name, save title, local match identifier and separate wardrobe were omitted. The generated inputs are plain synthetic saves. The test writes no password, recovery key or vault to disk.

[Earlier account design](HOSTED_ACCOUNT_PROPOSAL.md) · Archived. No hosted account, mail service or session cookie is required.
