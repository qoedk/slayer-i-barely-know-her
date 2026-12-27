# Optional sign-in and private cloud saves

## Playing on more than one device now

The working version uses your own synced folder. You do not need a hosting account, a Ravenfjord user name or an email address. The game has no account server. The separate hosted proposal below has **not** been activated.

1. Save a match. Open **Cloud saves** in the main menu, pause menu or save screen. Choose **Create a vault**. Pick a named slot or autosave. Choose whether to keep custom names and include the latest court wardrobe. The match retains the equipment and perks in use when saved.
2. Use a unique password of at least 15 characters. Save the recovery key securely away from the file and re-enter it. Anyone with the file and either secret can open it. Losing both leaves no recovery route.
3. In a browser with the [local file picker](https://developer.mozilla.org/en-US/docs/Web/API/Window/showSaveFilePicker), choose **Save in synced folder** and select a new .ravenfjord file inside a folder already synced on your computer. You can opt into automatic updates per slot. If using a browser without this feature, download a fresh encrypted copy and move it to your drive after saving.
4. Wait for the game to verify the file and for the drive app to finish syncing. On your other device open **Cloud saves → Unlock a vault**, choose the synced file or open a downloaded copy, and enter the vault password. Compare time and court with your local copies. Restore into an empty slot to keep both. Use **Load game** to play. Restoring a wardrobe replaces it, so check that option only if wanted.
5. For continued updates choose the synced file with the file picker, update the desired vault slot and opt into automatic writes. Imported downloads use manual transfers. The game checks the previous contents before writing and stops when the file has changed. Use one device at a time. Offline edits on two machines can still produce conflicting copies. Keep both files and restore into different slots.
6. **Use recovery key** unlocks without the password. **Change password** creates a new key and recovery key for the entire archive. Keep the old copy until the new one opens successfully. Old backups still use old secrets. Delete unwanted files with the drive provider, including backup history.
7. **Lock vault** releases the in-memory file and keys. Refreshing, leaving the page or hiding it for 15 minutes locks the vault too. A new match started from the unlocked title stays in the same page. Other reloads need a fresh unlock. Ordinary local saves remain in this browser in clear text. Use a private browser profile on shared computers.

### Security boundary of the shipped file format

Browser Web Crypto generates a random 256-bit vault key. A password key derived with [PBKDF2-HMAC-SHA256 at 600,000 iterations](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) and a 128-bit random salt, and a separate random 256-bit recovery key, independently protect it. Each [AES-GCM operation](https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams) uses a fresh 96-bit random IV. The authenticated context binds the two wrappers to their vault ID and purpose and the payload to its header. Passwords and recovery keys are never written to browser storage. A strong password is essential because a stolen file can be tested offline.

Only a chosen save or autosave and optional court profile enter the archive. The private Continue slot, launch tickets, local game ID, browser preferences, settings, diagnostics and order logs stay out. The game creates no identity or tracking cookies, collects no email and requests no device location. Hosting infrastructure still processes network addresses. A synced drive provider can see file metadata. This design does not protect against a compromised browser, hostile code served on the same origin, malware, deletion or a provider replaying a complete older file. Treat files as personal game backups. Use only your own. No independent audit or real cross-provider sync timing test has been completed.

### Checks

tests/vault.test.ts covers Web Crypto, invalid credentials, tampering, name omission, all 20 courts, preserving conflicts and storage failure. tests/vault.spec.ts moves a file into a fresh browser, recovers it, changes both secrets, restores and plays, then exercises automatic named saves and conflict refusal with an actual browser file. The test substitutes origin-private storage for the native file chooser. It does not submit personal data to a cloud provider.

# Future option for a dedicated account host

The remainder is a proposal for a separate service if a private application host and transactional mail provider become available. Do not treat it as a description of the current production game.

## Player experience

Keep **Play on this device** as the default. No sign-in wall, account prompt during a battle or remote request for local saves. Offer **Back up and play elsewhere** from Save and Options. Explain what will leave the device, the recovery requirement and the last successful upload before enabling sync.

1. Choose which slots and court profiles to bring over. The preview stays on the device. Offer to omit custom queen and save names, including embedded profile names in snapshots. Retain the originals locally. Use generated labels such as “Ravenfjord · Amber Otter 42” in the passkey picker. A court nickname is never a login.
2. Create a discoverable passkey with user verification. The device handles its PIN or biometric unlock. No email is required. Omit password, telephone, social account, real name, contacts, birthday and location fields. Explain that a platform passkey provider may have its own account and sync policy.
3. Save a private recovery kit offline and prove it can unlock a test record before the first upload. Encourage a second passkey on a separate device or hardware key. Make the kit printable and accessible. Keep it out of browser history, clipboard automation, analytics and support.
4. On another supported desktop, select **Continue from cloud**, verify a passkey, then unlock the vault. On compatible synced authenticators this can take one gesture. Otherwise use the kit. Preview the device and cloud copies side by side before replacing anything. Preserve both on conflict. Sign out and clear downloaded data by default on shared computers.
5. Offer **Devices and passkeys**, **Sign out everywhere**, **Export**, **Stop syncing** and **Delete cloud account**. Export is an encrypted archive with a tested import path. Deleting the cloud copy never silently erases the original local game.

## Finding an account and replacing a credential

Keep guest play available without an account. A discoverable passkey lets the player choose an account from the device prompt. There is no username to remember and no game password to change. A player can rename their queen privately. In **Security → Manage passkeys**, verify again, register and test a replacement, then revoke the old passkey and its sessions. Changing the device PIN happens in the operating system. Never remove the last usable unlock method without a tested replacement.

Offer an unchecked **Add a recovery email** box after passkey enrolment. Explain that this is personal data shared with the transactional mail provider for verification, security alerts and account reminders only. Permit a private email alias. Keep this optional to support people who prefer the recovery kit alone. No marketing, open pixels, link tracking, location collection, contact discovery or address in diagnostics.

1. With fresh passkey verification, send an expiring confirmation code. Require manual entry in the original session. Bind it to the address, account and purpose. Limit attempts and resends, invalidate superseded codes, store only a keyed verifier, and expire after ten minutes. Delete unconfirmed addresses within a day. Never attach an existing verified address to a different account automatically.
2. Keep the confirmed address encrypted separately from the vault with restricted delivery permissions. Use a keyed lookup digest for exact account lookup. Keep keys outside the database. Delete the address, lookup digest and outstanding challenges on opt-out or account removal, with the same backup expiry. Require short, documented retention from the mail provider.
3. **Can't find my account** accepts the address and always gives the same timed response, “If that address is confirmed, check your inbox.” Send only a generated account label, instructions for finding the passkey and the official sign-in origin. Rate-limit per destination and globally. Never include a game name, credential, saved game or sign-in link.
4. A verified mailbox may help locate the account or flag unexpected changes. It never suffices to sign in, reset a passkey or decrypt a vault. Lost devices use the independent recovery kit below. Verify a replacement email before switching. Require fresh authentication and send change notices to the old and new addresses. Offer removal at any time.

Review [OWASP recovery guidance](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html) and [authentication guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) before implementation. Exercise wrong, reused, delayed and expired codes, mail scanners, suppressed delivery, removed addresses, account enumeration resistance and recovery under interruption with synthetic accounts.

## Small notice on the main sign-in screen

Display this keyboard-accessible popover before starting cloud sign-in. Keep **Play on this device** and **Privacy details** available. Escape closes the notice and returns focus. Dismissing it creates no cookie. Keep a link to reopen it. Publish this wording only after verifying the service and its providers.

> **Essential cookies only**  
> Signing in uses one secure cookie to keep your session open. We don’t use advertising or tracking cookies. Recovery email is optional. Play on this device without signing in at any time.  
> **Continue to sign in** · **Play on this device** · **Privacy details**

Set only the first-party `__Host-ravenfjord` cookie on verified sign-in. Bind pre-authentication challenges to a one-time transaction held in memory. Give the cookie an opaque random reference to a server-side session. Never put the account label, address, game data or encryption key in it. Expire the cookie and revoke the session on sign-out. Do not silently restore a logged-out identity. A valid session may show a generated account label after server validation. Test browser restoration and shared-device handoff against server expiry. See [MDN cookie guidance](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies).

**Privacy details** must distinguish device storage for local saves and settings, account records, and transient network processing. A connection exposes an IP address to network infrastructure. Disable address retention, IP-derived location, fingerprinting, cross-site identifiers, analytics and raw access logs across the host, CDN, API, mail provider and crash reporting. Use short-lived per-account and global throttles. If any processor cannot meet this requirement, change providers or disclose the precise exception and obtain the operator's decision before launch. Do not claim that the current third-party Pages host processes no IPs. Check cookie and privacy obligations for the chosen regions with counsel.

## Trust boundaries and collection

Use a dedicated HTTPS game origin under a domain controlled for the expected life of the game. Choose it before enrolling passkeys. The existing GitHub Pages path shares an origin with other projects and cannot safely isolate account cookies or local storage by path. Retain the current URL for guest play. Provide an explicit, versioned encrypted export/import to move saves between origins. Never put a save or a recovery token in a URL.

Serve the client and a small same-origin API behind one TLS endpoint. Use a maintained WebAuthn server library, a managed relational store with encrypted backups and private networking. Keep service credentials in the host secret manager. The browser never has administrative database credentials. Restrict production deploy and database roles separately, require MFA and reviews for access, and use short-lived deployment identities.

| Data | Necessary use | Proposed retention |
| --- | --- | --- |
| Random account ID and random opaque WebAuthn handle | Separate vaults and find a passkey account | Until deletion |
| Credential ID, public key, signature counter and required verification flags | Validate sign-in and revocation | Until credential removal |
| Hashed session handles, account, expiry and latest verification | Revoke access and require fresh verification | 30 minutes idle, 12 hours absolute. Keep an unlocked local match playable after expiry |
| Encrypted vault objects, wrapped keys, random object IDs, schema, revision and coarse update time | Recovery, synchronisation and conflict control | Current and at most two prior versions for seven days, subject to quota |
| Coarse security events without payloads or raw addresses | Abuse detection and incident review | Seven days. Use short-lived rate-limit buckets, discard within a day |
| Encrypted backups | Disaster recovery | Thirty days maximum. Reapply deletion records before restoring access |

These are proposed limits to enforce and verify with the host. A server sees network addresses during requests, traffic timing, ciphertext lengths, account linkage and access counts. A random identifier is pseudonymous. Disable routine IP retention, request bodies, query strings, cookies, user-agent and referrer logging at edge, host, API and error tracker. Audit vendor defaults, backups, legal obligations and deployment region before enrolment. Support only receives a player-selected, redacted diagnostic export. No tracking pixels or third-party scripts on the account origin.

## Authentication and vault recovery

- Generate at least 32 random bytes for the opaque user handle. Use discoverable credentials, required user verification and no identifying attestation. Validate one-time, short-lived, purpose-bound challenges, exact expected origin, RP ID, credential ownership, signature and user verification on the server. Consume challenges atomically. Use generic errors, bounded attempts and backoff. Treat counter anomalies in the context of synced credentials. Follow [WebAuthn verification and privacy rules](https://www.w3.org/TR/webauthn-3/).
- Rotate server sessions on authentication, privilege changes and recovery. Use an opaque __Host- cookie with Secure, HttpOnly, SameSite=Strict, Path=/ and no Domain. Check exact Origin and CSRF tokens on changes. Deny cross-origin API access, embedding and caching of private responses. Never keep bearer tokens in local storage. Require fresh verification for credential management, export and deletion. [OWASP session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- Authenticate before serving any record. Derive account scope only from the verified session. Enforce it in every query, database policy and backup/restore tool. Test cross-account reads, writes, deletes and stale sessions. [OWASP authorisation](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- Use a reviewed client-side envelope-encryption implementation with a random vault key. Use authenticated encryption with unique nonces and bind account, object, version and schema as associated data. Wrap the vault key separately per credential with a key derived locally using the [WebAuthn PRF extension](https://www.w3.org/TR/webauthn-3/#prf-extension) where supported. Feature-test actual unlock on each browser. Never upload PRF output, vault keys or unwrapped plaintext. Avoid serialising raw extension results in WebAuthn responses. [OWASP cryptographic storage](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html)
- The recovery kit contains an account locator, an independent high-entropy single-use sign-in recovery secret and a separate random vault recovery key. Only the sign-in secret verifier and a separately wrapped vault key are stored server-side. The vault recovery key stays on the device or in the kit. A browser without PRF can authenticate using a passkey and unlock locally using the vault part of the kit. Avoid caching that key by default. Never derive encryption from a credential ID or signature.
- Lost all passkeys? Verify the recovery secret, require successful local vault unlock and new passkey registration, revoke old sessions, rotate credentials and recovery material, then verify the restored data. Make recovery transactional so a network failure cannot destroy the only usable copy. Treat possession of the complete kit as account control. If both the kit and all working unlock methods are lost, support cannot decrypt the saves. Explain this up front. Never offer an email or support bypass.
- Removing a device blocks future requests. For suspected compromise rotate the vault key and re-encrypt remaining objects. Already downloaded plaintext cannot be recalled. A malicious client deployment or compromised device can read unlocked data. Mitigate with a restrictive tested CSP, locked dependencies, no third-party JS, reviewed and reproducible releases, and monitoring of asset integrity. A database breach and a compromised live application are different threats.

## Integration and failure behaviour

Keep the simulation deterministic. Write locally first in src/match.ts. After success, enqueue a copy outside the tick loop. Use an explicit allowlist for named slots 1–3, optional autosave 0 and selected profiles in src/profile.ts. Exclude resume slot 4, launch tickets, local game IDs, diagnostics, telemetry, browser preferences, voice samples and order logs. Serialize a dedicated versioned transfer format instead of uploading localStorage. Validate bounded schemas and migrations before importing. Keep private storage scoped per account, separated from guest saves. Clear data and pending uploads on sign-out unless the user deliberately exports a copy.

- Registration and sign-in use separate options and finish endpoints. The session endpoint lists and revokes authenticated sessions. Recovery and deletion are separate, reverified flows.
- Fetch an encrypted manifest with opaque IDs. Use authenticated conditional writes per object with If-Match, atomic revisions, idempotency keys and size limits. Use create-only initial writes. Never overwrite an unknown future version. Compare authenticated revisions with locally known high-water marks and alert on unexpected rollback. A new device cannot independently prove freshness against a malicious service without an additional trust source.
- Show **Saved locally**, **Sync pending**, **Backed up** or **Choose a copy**. Coalesce checkpoints, retry with bounded backoff and resume after sign-in. Handle browser quota, offline play, two tabs, device clock skew, account switching and interrupted uploads. Never add renown twice or combine divergent match states automatically. Deletion invalidates all sessions and queued writes and prevents old devices recreating the vault.

## Release gates

1. Build local encrypted export and restore first. Test legacy slots, all courts, named saves, tutorial progress, embarked units and two full Libraries. Verify equal state after the same orders and ticks. Include corruption, oversized input and future versions.
2. Run a private staging service with synthetic data. Exercise synced passkeys, a hardware key, a browser without PRF, account recovery, device removal, cross-account isolation and deletion through backup expiry. Test Mac and Windows across browser restarts and private windows.
3. Commission an independent security and privacy review covering session controls, vault design, deployment permissions, data retention and provider contracts. Rehearse key loss, account compromise and restore. Verify the network trace contains only allowed metadata and encrypted saves. Publish plain-language retention and recovery notices.
4. Offer an opt-in pilot only after the recovery drill and accessibility tests pass. Keep a server switch to disable new enrolment or writes without disabling guest play or local export. Review failed sync counts without personal identifiers. Do not enrol real accounts until the permanent domain, hosting region, operator and security review are approved.
