# Synergy Lab website

This is the repository for editing and publishing the Synergy Lab website at
Georgia Tech. The live site is [gt-synergy-lab.github.io](https://gt-synergy-lab.github.io/).

## Updating the website

Make edits to Team, Research, Tools, Tutorials, and other pages in the
[official website repository](https://github.com/gt-synergy-lab/gt-synergy-lab.github.io).
Start from the latest `main`. If you have write access, you can edit the files
directly in this repository. Open a pull request for changes that need review.
GitHub Pages publishes changes once they reach `main`.

The [old preview site](https://gt-synergy-lab.github.io/synergy_lab_website_test/)
is a separate deployment. Use the local preview below to test current changes.

Do not store passwords, API keys, SSH keys, or server credentials in this repository.

## Local preview

Run from the repository root:

```bash
python3 -m http.server 8000
```

Then open <http://127.0.0.1:8000/>. Do not open the HTML through `file://`; the Publications page loads local data with `fetch()` and requires HTTP.

## GitHub Pages deployment

After changes reach `main`, check **Deploy static content to Pages** in the
repository’s **Actions** tab and verify the updated page on the live site.
The deployment workflow can also be run manually from the Actions tab.

## Production domain later

Keep the existing `synergy.ece.gatech.edu` site in place until the new GitHub-hosted website is reviewed and the domain migration is approved.

After the lab website has been reviewed and Georgia Tech approves the hosting change:

1. Add `synergy.ece.gatech.edu` under **Settings → Pages → Custom domain**.
2. Ask the Georgia Tech/ECE DNS administrator to point the site's CNAME to `gt-synergy-lab.github.io` (without a repository path).
3. Wait for DNS and HTTPS provisioning to complete.
4. Recheck every page before retiring the WordPress version.

## Runtime contents

- `index.html`: homepage.
- `pages/`: content pages.
- `assets/css/`, `assets/js/`, and `assets/img/`: site presentation and media.
- `assets/scripts/pub_list/`: Publications data loaded at runtime.
- `assets/vendor/`: only the third-party browser files used by the pages.
- `.nojekyll`: prevents Jekyll processing of static asset paths.

## Refresh publication metadata

The lab server runs `scripts/run_publication_update.sh` every 30 days. Each
refresh checks out a fresh copy of the official repository's latest `main`.
It updates the publication data and the paper announcements on the homepage
and News page. The script validates the change and uses a regular Git push.
If another edit reaches `main` while a refresh is in progress, Git rejects the
stale push and the next attempt starts from the latest `main` again.

The server account needs Codex CLI signed in, Git push access, Python 3.9
or later, Node.js with `node --test` support, and `flock`. The timer invokes
`bash scripts/run_publication_update.sh --due`. Use `--dry-run` to check
proposed changes without publishing, or `--now` to run immediately.
Set `SYNERGY_PUBLICATION_REMOTE` if the server uses a different Git remote URL.
Open a PR to add a missing paper sooner or correct an existing entry.

To refresh the source snapshots manually:

```bash
python3 scripts/refresh_publications.py
```

This uses Python's standard library to refresh `scholar_order.json` from the
faculty Google Scholar profile and `faculty_publications.json` from the faculty
publication page. It also refreshes `paper_abstracts.json` from the arXiv API,
matching exact normalized titles and preserving the original text and versioned
source link. It supplements these with OpenAlex indexed abstracts matched by
title, year and author, with both the index and publisher DOI linked. Only
unambiguous matches are displayed; other abstract buttons are hidden. An arXiv
abstract may differ from the final published version. Existing fragment summaries
are not used. Manually verified publisher abstracts are retained in
`reviewed_publisher_abstracts.json` and reapplied on refresh. Reviewed links for
papers whose source title or online year differs are recorded in
`reviewed_abstract_links.json` with their stable identifiers; the source title
and identifier must still match on each refresh.
The script parses data literals without executing remote JavaScript.
Incomplete fetches leave previous data intact. The monthly run uses
`--best-effort` to continue with available sources. Newly discovered faculty
titles are reported for review. When adding a paper manually, update its HTML
fragment, `papers.json`, and `papers.bundle.html` together. The monthly job
rebuilds the bundle from the manifest.

For each Paper button, prefer a verified arXiv record, then the official
publisher or proceedings, and use Google Scholar when neither is available.
The refresh collects publisher DOIs independently of abstract availability.
Verify the venue and year when titles are shared by conference and journal
editions. Keep a verified publisher URL in the fragment when the index match
is ambiguous.

The archive includes both published papers and preprints, with no publication
status filter. Multiple topics are combined with AND. Topics and search can be
combined and shared through the URL. Ordering is fixed to newest first.

The refresh imports topic assignments for matching papers from the faculty
publication page. Explicit lab assignments take precedence. Papers without
either assignment use their existing tags and keyword matching.

Confirmed conference/journal dates take priority over an earlier arXiv/Scholar
date for both year groups and ordering. Papers are sorted newest first by year
and available presentation or publication month. Preprints use the first arXiv
posting date where available; otherwise the local/Scholar year is used. Records
without a reliable month appear after dated papers in the same year, with the
original order breaking ties. Full titles, venue names, authors, and available
months come from faculty metadata; venue month defaults can be approximate.
Every refresh also records original arXiv submission dates (not revision dates).
Verified event dates in `publication_versions.json` override recurring venue
defaults; their start day is used to order conferences within the same month.

Each refresh records exact title variants, reviewed aliases, and available
arXiv/DOI identifiers. When a preprint matches a published work, the archive shows
the published citation once and keeps old titles searchable and supplemental
links accessible. Conference and journal editions remain separate. Unmatched
renames are reported for review; similar wording alone is not a reliable match.

`publication_versions.json` stores reviewed title/version relationships, source
links, and publisher-confirmed corrections. The refresh script reapplies these
on every run, including the IMS 2022 correction. Aliases are scoped to a venue so
a conference preprint cannot silently relabel a separate journal edition.
See [the November 1 version audit](docs/publication-version-audit-2026-11-01.md)
for confirmed merges and the remaining preprints.

Award labels remain locally reviewed: the lab's MLSys no-Oral correction must
not be overwritten by a crawl.
Venue names are bold in the citation, with a colored short venue/year badge
beside the paper title; preprints have neutral badges.

Run the publication reconciliation checks with:

```bash
node --test tests/publication-metadata.test.js
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s tests -p 'test_*.py'
```
