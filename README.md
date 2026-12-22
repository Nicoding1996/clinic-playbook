# Clinic Playbook

An Atlassian Forge app for operations teams at multi-branch clinics and hospital groups. It links each request in Jira to the clinic's own procedure page in Confluence, turns the procedure into a checklist, flags patient safety risk, guards patient privacy, and drafts a playbook update when the same problem keeps coming back.

Built for Codegeist 2026, category Specialized Industries (healthcare), with a Rovo agent for the Best Rovo Agent prize.

## What it does

**Issue panel (Jira and Jira Service Management).** Open any ticket and choose Clinic Playbook.

- Finds the best playbook: it reads the pages labelled `clinic-playbook` in the configured space (Confluence REST v2), then ranks them locally on title words and the Triggers section, with a small synonym list (sterilizer and autoclave, fridge and refrigerator, sphygmomanometer and blood pressure, outage, brownout and blackout). It shows the match score, the words that matched and up to two alternatives.
- Reads the playbook steps (first ordered list under the Steps heading) and the page's `risk-high`, `risk-medium` or `risk-low` label.
- Sets a safety level, the higher of the playbook risk and keyword rules: Patient safety, Clinical operations or Facilities.
- Checks the ticket text for patient identifiers (Philippine mobile numbers, dates of birth, `Pt.` or `patient:` followed by a name, MRN and patient ID patterns) and shows a warning with masked samples and a one-line fix.
- Adds the label `cp-<playbook-slug>` to the ticket and counts tickets with that label in the recurrence window. At the threshold it shows "This keeps happening: 4 times in 30 days across Bacolod and Iloilo" with a Draft playbook update button.
- Shows the steps as a checklist with a progress bar. State is stored per ticket. A button posts the checklist to the ticket as a comment.
- Draft playbook update creates a child page of the playbook titled "Proposed update: <playbook> (<date>)" with the linked tickets, patterns, a clearly marked placeholder for the new step, and a link back. Only one draft per playbook is created in 24 hours.

**Admin page (Clinic Playbook settings).** Confluence space key, Jira project key for demo tickets, recurrence threshold and window, extra safety keywords, and the Load demo clinic button.

**Rovo agent (Clinic Playbook).** Four actions that reuse the same code as the panel: `find-playbook`, `triage-request`, `check-recurrence`, `draft-playbook-update`. The panel works fully without Rovo.

## Set up for judges

1. Install the app on a site with Jira and Confluence: [install Clinic Playbook](https://developer.atlassian.com/console/install/25d2e864-b019-4f88-bfea-ed8ffbd3aa94?signature=AYABeM0PcPSmLEdlUDkG8lQihYQAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBJzke4ebCMwiaqY2dnT3boAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDJFzOQpJ9qS116Ks2QIBEIA738xx7KirbMtVflt0ujrTJVOFUINEL%2BXolatc8GupxH4S%2FNO15w%2BJrta8U3BkHat1JrGVNWEaNveMCu8AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgEWwuqi6vQRtCuQqAqqtOZzAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMjOZ4rxJfPfV7U0owAgEQgDsrzl8WHLn3cGHAMtW0wPQqnIypOAbjtwDL1glWvQH4VrUXTQ%2BjI%2FaxCZtLM462%2BdEbMgwsdlG1pv4TNAAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEASqMCXEG7Pg%2FDfThEb0IM04AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAwxl9xp23yMX5XzQ4cCARCAO4dQ3qREKF7TVTTZmmNVoBjON35Ds1J5KrLECNVJolV30TPt4pZI0Y7IEbCgV7QWvYfm%2BU%2FblFOsEslCAgAAAAAMAAAQAAAAAAAAAAAAAAAAAMAHL7qhKkZ2rgB%2FU9sJpN7%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADLcjfKHfXgrGSBaNypNQE07lED6wBggKZvQwiV1%2B%2BQ6c02kSGyS5hf6xNnNZC4C6MmzixZ2e9NJ5c0WL2Hx0PKxxlI%3D&product=jira&product=confluence). The link adds the app to both Jira and Confluence.
2. The app works in one Confluence space and one Jira project. If the site doesn't have them yet, create an empty Confluence space and a Jira Service Management project first (any names) and note their keys. It was tested with a Jira Service Management project, so that works best.
3. In Jira, open Settings, Apps, Clinic Playbook settings. Enter the Confluence space key (for example `CLINIC`) and the Jira project key (for example `CLINIC`). Save.
4. Select Load demo clinic. It creates six playbook pages and ten tickets and lists them with links. Running it again does not duplicate anything.
5. Open the ticket "Autoclave failed cycle twice this morning". If the Clinic Playbook panel isn't open yet, select the Clinic Playbook button in the row of icons under the ticket title. The panel shows the playbook, a Patient safety level, the checklist, and the recurrence card for four autoclave tickets across Bacolod and Iloilo. Select Draft playbook update.
6. Open "Complaint at front desk about waiting time" to see the privacy warning. The details in it are invented.
7. Optional, if Rovo is available: open Rovo chat, pick the Clinic Playbook (Jira) agent and try "The autoclave at Bacolod stopped mid-cycle. What do we do?"

The demo group is fictional ("Lumen Family Clinics", branches Bacolod, Iloilo, Cebu). No real device, drug or company names are used.

## Scopes

| Scope | Why |
| --- | --- |
| `read:jira-work` | Read the ticket, search for tickets with the same recurrence label, read the project's issue types. |
| `write:jira-work` | Add the recurrence label, post the checklist comment, create demo tickets. |
| `read:space:confluence` | Find the configured space and the site address (Confluence REST v2). |
| `read:page:confluence` | Read playbook pages and their steps, and look for existing pages by title. |
| `write:page:confluence` | Create demo playbook pages and proposed update drafts. |
| `read:label:confluence` | Read the `clinic-playbook` and `risk-*` labels on pages. |
| `write:label:confluence` | Label demo playbook pages. |
| `read:confluence-content.all`, `write:confluence-content`, `read:confluence-space.summary`, `search:confluence` | Classic scopes for the one v1 call the app still makes (adding labels to a page), which v2 does not offer. |
| `storage:app` | Forge key-value storage for settings, checklist state and draft records. |

The app calls Jira and Confluence as the app (`asApp`), so it can read a playbook space even when the person viewing a ticket cannot. Only the ticket and the playbook are used. Use a space that all clinic staff are allowed to read.

## Architecture

```
manifest.yml                 modules, scopes, runtime
resource/agent/prompts/      Rovo agent prompt
src/core/                    pure logic, no Forge imports, unit tested
  match.js                   token scoring, synonyms, ranking
  steps.js                   Confluence storage format parsing
  safety.js                  safety level from risk label and keywords
  privacy.js                 patient identifier detection and masking
  recurrence.js              labels, branch, summaries, common words
  checklist.js               checklist state
  adf.js, storage.js         Jira comment and Confluence page builders
  analyze.js                 combines match, safety and privacy
  settings.js, demo.js       settings rules and demo data
src/services/                Forge API wrappers and the app flow
  http.js                    requestJira/requestConfluence with readable errors
  jira.js, confluence.js     API calls
  store.js, settings.js      key-value storage
  clinic.js, checklist.js    analyze, draft update, checklist actions
  demo.js                    Load demo clinic
src/resolvers/index.js       resolver for the panel and admin page
src/actions/*.js             Rovo action functions
src/frontend/panel.jsx       issue panel (UI Kit)
src/frontend/admin.jsx       admin page (UI Kit)
test/*.test.js               node:test unit tests
```

Every resolver and action returns `{ ok, data }` or `{ ok: false, error }` with a readable message. The panel never renders blank: it shows a loading state, an error with a retry button, or a "no match" explanation.

## Privacy by design

- Patient identifiers are detected in memory only. Findings carry masked samples and counts. The detected values are never logged, stored or returned.
- Storage holds settings, checklist steps (playbook text) with done flags and times, and the URL of the last draft per playbook. It holds no ticket text, names or account IDs.
- The app runs entirely on Forge, with no external servers or egress. Full policy: [PRIVACY.md](PRIVACY.md).
- Ticket summaries that contain identifiers are not copied into Confluence drafts.
- The Rovo agent prompt tells it never to ask for or repeat identifiers, and the action responses contain only the kind of identifier found.

## Development

```
npm install
npm test        # node --test, no extra dependencies
```

To run your own copy, run `forge register` (it replaces `app.id` in `manifest.yml`), then `forge deploy` and `forge install` for both Jira and Confluence. The runtime is `nodejs22.x`, and the Forge CLI needs Node 22.23+ or 24.22+.

## Known limits

- A resolver call has a 25 second limit, so Load demo clinic runs in two calls (pages, then tickets).
- The Branch value comes from a custom field named "Branch" if the site has one, otherwise from a label such as `branch-bacolod`.
- Matching is word based with a short synonym list. Add the words your staff use to the Triggers section of a playbook to improve a match.
- The `cp-` recurrence label is added to a ticket the first time its panel is opened.
