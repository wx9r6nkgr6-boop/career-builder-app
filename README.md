# Career Builder web app · v1

A static, client-side `.xlsx` review interface. The application repository is public, but no private workbooks, personal information, credentials or analytics are included. It has no backend, tracking scripts or third-party dependencies.

## Use

1. Open the published GitHub Pages site in a modern browser. Select **Try a sample** to explore fictional records, or **Open Excel** to load a local `.xlsx` file.
2. For GitHub sync, create a fine-grained personal access token for the **one private data repository**. Grant only Contents read/write (Metadata read is automatic). Choose an expiration. Never commit the token or paste it into a message.
3. Select **Connect GitHub**, enter `owner/repository`, folder `workbooks`, and the token. The app verifies the repo remains private and loads its `.xlsx` files using GitHub's API. The token is session-memory only; it is discarded on reload/disconnect. No application data is saved to browser storage.
4. Review cards, use **All columns**, inspect **All worksheets**, and edit fields in **Feedback**. The app uses workbook row/cell identities, and linked feedback is matched by Job ID only within that workbook. It uses each workbook's validation options when they are literal lists or simple single-range lists. Formula cells are protected.
5. **Save to GitHub** commits only edited remote workbook(s), checking the original blob SHA and requiring a confirmation. If someone updates a file first, the app refuses overwrite, preserves your staged edits, and lets you download an edited copy. **Download Excel** exports a local copy; locally opened workbooks are never automatically uploaded to GitHub.

## Preservation and limitations

The app reads Office Open XML ZIP parts and modifies only the edited worksheet XML parts, and the calculation flags in workbook.xml. The original ZIP part contents of untouched worksheets, styles, charts, tables, relationships, validations, and other components are preserved. It does not recreate the workbook from a JSON table. Excel recalculates formulas on open; formula values shown in the browser are cached and may be stale after edits. The UI does not insert or delete rows or change formulas, formatting or validation definitions. Existing hyperlinks keep their original targets. This is not a full Excel engine. Supported: `.xlsx` files under GitHub Contents API's base64 size limits, worksheets up to 20,000 rows and 300 columns; modern Chrome, Edge, Firefox and recent Safari versions supporting Compression Streams `deflate-raw`. The browser connection is not an OAuth sign-in, and the user should issue a short-lived fine-grained token scoped to only the private data repo. Keep this public repository code-only.

## Deploy

GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root. The site is `index.html`, with no build dependencies. Never put workbooks or tokens in this repository.
