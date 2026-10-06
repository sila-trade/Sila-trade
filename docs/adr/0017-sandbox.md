# 0017 · A sandbox: Sila's admins open any party's seat, and read the mail Sila sent

**Context.** The owner tests the live product end to end with made-up companies, goods and documents, and wants to
reach every party in that scenario the way the demo's chooser opened every workspace. On a real deployment no one can
do that: each person works only in the seats their own account holds. The scenario's parties also have no mailboxes,
so the invitations, confirmations and request links Sila sends them can't be read anywhere.

**Decision.**
- **A deployment says it is a sandbox.** `SANDBOX=on` marks a deployment that holds test data only (staging). It is
  off by default and never set where real companies work. The server warns at start when it is on.
- **Sila's admins open any seat there.** A person with Sila's admin switch sees every company and body, its people and
  a link-only party's open links (`/sandbox/`), and opens any person's seat. The session works in that seat, through
  the same rules as its owner, until the admin comes back to their own; a bar on every screen says whose seat it is.
  Nobody else sees the sandbox, and an admin who loses the switch loses the seat with it.
- **What they do there is theirs.** The command log keeps the admin's account; the audit entry reads "Fatima Al-Sabah
  (Gulf Horizon) · opened by Mariam Al-Ali (Sila) in the sandbox"; the evidence ledger records the admin's seat beside
  the person's; a signature is the admin's own sign-in at Keycloak, for the person's statement. Opening a seat is in the
  audit too.
- **The mail Sila sent.** The sandbox lists every e-mail Sila sent (from the outbox), newest first, with its links, so
  each party's link can be followed as its recipient would.
- **The workflow simulation.** `npm run simulation -- start` puts in imaginary parties, one person each, for every
  workspace a party works in (a trading company, a customs brokerage, the heads of customs' four posts and the
  pre-arrival desk, PAFN and PAI) through the commands production uses, and nothing else: no files, documents or
  papers. Suppliers, forwarders, lines, agents and banks come in through the files' request links. That state is saved
  as the simulation's start (a copy of Sila's tables in a schema of the same database). The admin page is the workflow
  simulation: open any seat (an imaginary person has no sign-in of their own), read the mail, and one button resets
  the simulation to its start: Sila's tables go back to the start in one transaction, the sign-ins at Keycloak made since are
  removed, and whoever is signed in stays, in their own seat.

- **Real companies beside the simulation.** A company that registers itself (from the register page, an invitation or a
  request link) is a real one (`Org.real`), whoever invited it: its people sign in themselves and it works with the
  simulation's parties as part of the workflow. It is no simulation party: the sandbox doesn't list it, open its seat or
  show its mail, and resetting the simulation keeps it: its own histories in the evidence ledger (the company's, and each
  file a real importer opened) with every row they record, its accounts and sign-ins, keys, links and mail still to go.
  What a simulation party did with it (an appointment, a file) goes back with the simulation. Companies there before
  this stay simulation parties.

**Costs.** A deployment wrongly marked as a sandbox would let Sila's admins act for its companies, and delete them: the
setting belongs only to deployments that hold test data, and the audit shows every seat opened. Signatures made in a sandbox are the
admin's, not the person's: they prove the flow, not the person's consent.
