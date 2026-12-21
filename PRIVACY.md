# Clinic Playbook privacy policy

Last updated: 22 December 2026

Clinic Playbook is a Forge app for Jira and Confluence, made by Lucas Salvana. This page explains what the app reads, what it keeps, and what it never touches.

## Where the app runs

Clinic Playbook runs entirely on Atlassian Forge. It has no servers of its own, sends no data outside your Atlassian site, and uses no third-party services or analytics.

## What the app reads

- The summary, description and labels of the Jira ticket you open, so it can match the ticket to a playbook.
- Pages in the Confluence space you choose in the app's settings, so it can find playbooks and their steps.
- Other tickets in the same project that carry the same playbook label, so it can tell you when a problem keeps coming back.

The app reads this data when you open the panel or use the Rovo agent. It reads with the app's own permissions, which a site admin approves at install.

## What the app stores

The app keeps a small amount of data in Forge storage, inside your site's Atlassian environment:

- Your settings: the Confluence space key, the Jira project key, the repeat threshold and window, and any extra safety keywords.
- Checklist progress for each ticket: the playbook steps, whether each step is done, and when.
- A note of draft playbook pages it created in the last day, so it does not create duplicates.

The app does not store ticket text, patient details, names, email addresses or Atlassian account IDs.

## Patient privacy

The privacy check looks for things like phone numbers, dates of birth, record numbers and patient names in a ticket, so staff can remove them. The check runs in memory each time the panel opens. The values it finds are never stored and never shown in full; the panel only shows masked samples such as `*********67`. Draft playbook updates leave out the summary of any ticket that looks like it holds patient identifiers.

## What the app writes to your site

- Labels on Jira tickets (for example `cp-autoclave-cycle-fails-sterilization-error`) to link a ticket to its playbook.
- A Jira comment, only when someone presses Post checklist to ticket.
- Draft Confluence pages, only when someone presses Draft playbook update or asks the Rovo agent for a draft.
- Demo pages and tickets, only when an admin presses Load demo clinic.

## Removing data

Uninstalling the app removes its Forge storage. Labels, comments and pages the app created stay on your site like any other content, and you can delete them as usual.

## Contact

Questions about privacy: Lucas Salvana, lucassalvana@gmail.com
