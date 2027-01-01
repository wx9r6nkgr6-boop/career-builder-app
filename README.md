# Career Builder web app · v1

A static, client-side `.xlsx` review interface. The application repository is public, but no private workbooks, personal information, credentials or analytics are included. It has no backend, tracking scripts or third-party dependencies.

## Use

1. Open the published GitHub Pages site in a modern browser. Select **Try a sample** to explore fictional records, or **Open Excel** to load a local `.xlsx` file.
2. For GitHub sync, create a fine-grained personal access token for the **one private data repository**. Grant only Contents read/write (Metadata read is automatic). Choose an expiration. Never commit the token or paste it into a message.
3. Select **Connect GitHub**, enter `owner/repository`, folder `workbooks`, and the token. The app verifies the repo remains private and loads its `.xlsx` files using GitHub's API. The token is held in memory by default. Optionally check **Remember this device** to store the scoped token, repository and folder in browser local storage and reconnect automatically on future visits. Only enable on a trusted personal browser; other scripts on the same origin can access local storage. **Forget this device** clears the saved credentials without ending the current connection; **Disconnect & forget** clears the saved credentials and unloads the private workbooks. Workbook contents and change notes are not persisted in browser storage.
4. Review cards, use **All columns**, inspect **All worksheets**, and edit fields in **Feedback**. The app uses workbook row/cell identities, and linked feedback is matched by Job ID only within that workbook. It uses each workbook's validation options when they are literal lists or simple single-range lists. Formula cells are protected.
5. **Save to GitHub** commits only edited remote workbook(s), checking the original blob SHA and requiring a confirmation. If someone updates a file first, the app refuses overwrite, preserves your staged edits, and lets you download an edited copy. **Download Excel** exports a local copy; locally opened workbooks are never automatically uploaded to GitHub.

## Preservation and limitations

The app reads Office Open XML ZIP parts and modifies edited worksheets, calculation flags and hidden decision-date constants in workbook.xml. The original ZIP part contents of untouched worksheets, styles, charts, tables, relationships, validations, and other components are preserved. It does not recreate the workbook from a JSON table. Excel recalculates formulas on open; formula values shown in the browser are cached and may be stale after edits. The UI does not insert or delete rows or change formulas, formatting or validation definitions. Existing hyperlinks keep their original targets. This is not a full Excel engine. Supported: `.xlsx` files under GitHub Contents API's base64 size limits, worksheets up to 20,000 rows and 300 columns; modern Chrome, Edge, Firefox and recent Safari versions supporting Compression Streams `deflate-raw`. The browser connection is not an OAuth sign-in, and the user should issue a short-lived fine-grained token scoped to only the private data repo. Keep this public repository code-only.

## Deploy

GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root. The site is `index.html`, with no build dependencies. Never put workbooks or tokens in this repository.

### Review workspace updates

- **Merged · all workbooks** is the default on import or connection. Matching job ID, employer and title across distinct workbooks are grouped on one opportunity; each editable field retains its workbook, worksheet and cell reference. Related application-tracker fields remain in a separate section; unmatched opportunities remain separate.
- **List cards** expands each review inline (one card per row); **Cards** opens the record drawer and **All columns** shows the complete set of job fields. All worksheets remains available for non-job data and worksheet cells.
- **Found** uses the earliest recorded discovery/first-seen date or dated search filename; no date is inferred from a posting date.
- Switch light/dark theme or collapse the sidebar. Those UI preferences are stored locally; GitHub credentials are stored only when Remember this device is explicitly enabled.
- **Change notes** opens a feedback inbox. After connecting to your private repository, add a note and save it to the private root-level `App_Change_Notes.json` file. Notes have a reference ID, date and status. The app retrieves and appends to the latest file using its SHA; a rejected write retains the draft. This is independent of workbook saving. No notes or tokens are committed to this public app repository.

### Decision-first review and application handoff

- Needs review excludes submitted, interviewing, offer and closed application records. The application tracker is checked when viewing one workbook as well as the merged view. Ready to apply filters positive explicit interest (Interested or High interest) without a submitted or closed application. A general Would consider or Maybe is not an application request.
- Interest comes first in the record editor. Choosing a nonblank decision sets the corresponding original Reviewed cell to its valid Yes/Reviewed value. Reason dropdowns are grouped; notes and role evidence are prominent. IDs, raw salary fields, score inputs and other workbook columns remain editable in Show all additional workbook fields or All columns.
- Apply now creates or resumes a private `Application_Requests.json` entry after workbook changes are saved. It checks current workbook SHAs and reuses an active request for the same record. Copy the request prompt and open ChatGPT; paste into your Career Builder project. The static web app cannot submit a ChatGPT message or an employer application. The assistant must verify job and duplicate status and obtain explicit approval before submitting.
- Canonical search-template instructions and the template itself are in the separate private data repository. Legacy workbooks remain readable and unchanged.

### Posting previews, industries and dates

- **Preview** displays the full stored description with recognizable qualification sections first. Open **Posting** to verify the source. When text is missing, the browser can request the public description from Greenhouse, Lever or Ashby without sending GitHub credentials. Unsupported or unavailable listings show a clearly labeled fallback. **Add full posting text** saves a complete pasted description in the connected private repository.
- A private GitHub connection loads the optional root-level `Posting_Summaries.json` alongside the workbooks. Summaries are prepared during search runs and reloaded on reconnect or GitHub reload. The app matches the job ID, employer, title and available posting URL. Standalone imports and missing matches show a labeled workbook fallback. Full text is stored separately at fullTextPath in private postings/ files. Public feed responses are kept only in memory.
- **All industries** supports multiple choices. A role matching any selected industry appears once. Counts reflect the current search and decision filters. Non-profit comes first when available.
- Submitted dates come from the linked tracker, including in a single search workbook view. Missing dates are left out.


### Application Center — human-directed A/C batches

- The Applications tab queues explicitly selected reviewed roles in mixed batches. High interest suggests A (manual package); lower interest suggests C (authorized automated submission). Per-role overrides are available. Existing requests are reused; requests remain private in the connected data repository.
- ChatGPT prepares exact packet versions in the private repository. The app displays original/proposed résumé changes, draft cover letter, screening answers, unresolved questions, verified-PDF downloads, and (for A) one section per actual employer application page with Next/Continue breaks and copyable answers. Requested text edits invalidate the old packet/approval and request regeneration; they do not silently alter a finalized PDF.
- Select individual reviewed packets and approve materials in a named batch. Authorizing C submission is a separate explicit action tied to the same packet version and SHA-256 digest. A never receives automated submit authorization. Changed/stale packets fail approval checks. PDF downloads and approvals validate SHA-256 against the private file bytes. See the private repository's Application_Workflow.md and Application_Queue_Contract.md.
- ChatGPT, **not this app**, executes permitted application work. Interactive application work uses connected local Chrome first. A blocked Chrome step must be surfaced to the owner in ChatGPT, and cloud browsing requires explicit scoped permission; no silent fallback. The app never opens employer forms automatically or submits, grants cloud fallback, or asserts receipt.
- The private queue preserves checkpoints, blocker and recorded outcome fields; the app displays outcome analytics by actual method, leaving unknown data blank. It checks current source/queue versions before writes. The application tracker remains authoritative for verified receipt/status and must be reconciled by ChatGPT.
- Regression test: run `node test_core.cjs` (Node 18+ with global Web Crypto, tested on Node 24). This mocked test checks mixed A/C queue, duplicate prevention, material and separate C authorization, digest/attachment mismatch, stale workbook refusal and required scoped fallback. Browser-level test, actual authenticated app write and local Chrome execution remain unverified; no real employer submissions were made.


### Saving, editing and availability

- Save progress appears beneath **Save to GitHub**. The session timestamp updates after GitHub confirms all edited workbooks. Partial failures show the number saved.
- Interest changes are dated in America/New_York and saved with the workbook as hidden defined names keyed by stable Job ID. A historical date labeled Saved comes from a verified save, when the original selection time is unknown.
- **Change notes → Edit** preserves the note ID, creation time and prior revisions. Saving a change reopens a resolved note. A conflicting update retains the draft.
- **Dormant** shows confirmed closures or verified dead postings from private availability metadata. They remain visible in All statuses and are excluded from Needs review and new application requests. This does not modify the underlying review decision.

### Dates and availability

- In Opportunities, sort **Date found · newest first** or **Date found · oldest first**. Workbook discovery dates take precedence over dated search filenames. Unknown dates sort last. Posting dates are separate.
- The deadline menu filters by any listed date, application deadline, priority date, today or later, or past dates. Dates use the New York calendar. Rolling applications without a date are excluded from dated filters. Filters combine with search, decision and industry selections.
- **Availability review** shows unconfirmed past closing dates and roles flagged for an availability check. Use Posting to check the employer page. These roles remain in Opportunities with their decisions intact. Priority dates do not trigger this view. A confirmed active check after the deadline clears the automatic flag. The monitor stores review separately from the workbook's Reviewed and Interest fields.
- The private posting index supports deadline.date (YYYY-MM-DD), deadline.kind (closing or priority), optional time and source, and availability.status (active, review or dormant). Local files without the index rely on workbook date fields.
