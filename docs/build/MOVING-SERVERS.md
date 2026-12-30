# Moving Sila to another host (or changing its secret)

Sila locks what it keeps with keys that live only in the server's settings, never in the database:

| Setting | What it locks | If it is lost |
|---|---|---|
| `APP_SECRET` | Request links stored on files and e-mails, sign-ins kept between visits, the Gmail connection, and every document's key when `FILES_KEY` is not set | Links stop opening, people sign in again, Gmail is connected again; with no `FILES_KEY`, **every document becomes unreadable, backups included** |
| `FILES_KEY` (when set) | Every document's key | **Every document becomes unreadable, backups included** |

A copy of the database without these settings opens no document. That is the point. It also means the settings must
move with the database, every time.

## Before the move (the owner)

1. Copy `APP_SECRET` (and `FILES_KEY`, if set) from the current host's settings into the owner's password manager. Two
   copies: the current value, and the one before it if it changed.
2. Needed on Production, which refuses to start without it (audit 228 KAR-23): set a `FILES_KEY` of the owner's own (`openssl rand -hex 32`) on the current host, with
   `FILES_KEY_PREVIOUS` unset. At the next start Sila moves every document's key under it (the log says "N file keys
   moved to the current files key"). From then on documents depend on `FILES_KEY` alone, which is kept apart from
   everything else.
3. Run `npm run check-keys` against the current database: every line must say "open" and "fingerprint matches".

## The move

1. Restore the database on the new host.
2. Give the new host the same `APP_SECRET` and `FILES_KEY`. Never let the new host generate its own (Render's
   `generateValue` makes a new one when a service is created from the blueprint).
3. Run `npm run check-keys` against the restored database, with the new host's settings. Do not point the app at it
   until it passes.
4. Start Sila. If the keys are wrong, Sila now stops at once and says which keys and what to set, without changing
   anything; it no longer crashes over and over.

## Changing the secret on purpose (after an incident, or to replace it)

1. Set the new value as `APP_SECRET` and the old one as `APP_SECRET_PREVIOUS` (for `FILES_KEY`: `FILES_KEY_PREVIOUS`).
2. Start Sila. At start it moves the links, documents' keys, the Gmail connection and the year keys (what the command
   log and the signatures are sealed under) to the new value, and logs how many.
3. When `npm run check-keys` shows nothing left under the previous value (links and year keys alike), remove `APP_SECRET_PREVIOUS`
   (`FILES_KEY_PREVIOUS`).

Changing `APP_SECRET` also ends everyone's session and voids join links already sent, which is the point after an
incident. People sign in again; a link not yet used is sent again.
