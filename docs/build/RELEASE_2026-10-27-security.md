# Second release of 27 October 2026: uploads and storage

What ships to `sila-redesign` as `910f418`: the security fixes found after the morning's gate (`NIGHT_2026-10-27.md`,
"Fixed after the gate"). The owner asked for it the same day, the most serious finding leaving the hosted service open
to one crafted upload until then.

## What it fixes

- **One upload could stop the server.** Three things Sila does with every uploaded PDF held far more memory than the
  file itself:
  - a part that grows past reason is now counted as it is read, without being held;
  - active content is looked for in the text as it is, capped at 16 MB of names;
  - a PDF of more than 100,000 objects is refused before anything opens it (the largest real one in the repository
    holds 2,284).
- **Uploads held at once.** Upload bodies and photos being joined into a PDF share room for two of the largest at a
  time. The next one gets "busy", and the browser tries it again once. A paper photographed page by page goes two
  photos at a time.
- **Small photos.** A photo under 4 KB joined into a PDF, or put in a filing package, is no longer refused as
  unreadable.
- **A refused upload says why**, with what to do: a script or protected contents (save it as a plain PDF), over 25 MB
  (said before sending), an image too large, an empty file, the antivirus, a dropped connection.
- **Storage.** Sila's admin sees the database's size and its uploads' against `STORAGE_LIMIT_MB`, warned from 80%;
  `/api/health/jobs` turns red with it; uploads stop at 95% with a plain reason, so everything else keeps working.
  `STORAGE_LIMIT_MB` isn't set on hosted yet: it is the owner's decision 3 in the night's note, from Neon's console.

## Gate, CI and deploy

- **The gate** on the batch, on the local stack: every walk (5,047), the web build, the database lane (374), the live
  journey and every party's journey.
- **CI** on `910f418`: server, contracts, web, live and image, all green (11:59 to 13:28 UTC).
- **Deployed** to `sila` at 13:29 UTC.
- **The hosted check after it:** 25 of 25.

## Going back

The build before this one is `7130f9a`, on the same database (no migration since). Deploying it again brings back
the memory hole above.

## On the work branch for the next release

- Any account can be deleted: one's own from the account page after signing in again, a company's by its admin once
  no file it is on is in progress, and one by Sila's admin at the person's request. The name stays on the files'
  records; the address and the sign-in go.
- Help inside the product: companies and brokerages ask Sila's team from the header, naming the file they ask from;
  Sila's team answers under Help; the answer comes back in Messages and by e-mail.
- The hosted test data put right by the rules, from the daily round: sign-ins whose every seat has ended go (the
  agency officers' from before), and suppliers verified over lines still to be checked go back to Sila's reviewer.
- The home page's pre-arrival line names customs only.
