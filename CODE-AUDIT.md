# The Periodic Table integration and refactor audit

## Staging follow-up · 14 December 2026

- Room assignments, unavailable periods, and group-size overrides now save by academic year and semester. The campus room inventory stays shared. Existing Current, Expansion, and Contingency settings are read as legacy defaults. A year-specific edit takes precedence, including an intentional clear. No migration rewrites existing settings.
- Replaced 93 Observation renderer reassignments with named render functions across 35 entry points. The first staging browser run exposed an initialization-order error. Version 5 initializes the workspace after the renderers are ready and uses the base navigation function during initial setup.
- Local fixtures verified independent assignments, unavailable periods, and group sizes in 2028–29 and 2029–30, a stale-write rejection, preserved legacy defaults, and matching values in Rooms, Staffing, and Timetable. The full local release suite passed.
- In Chrome on staging, verified the year selector, saved an unavailable period in 2028–29, checked that 2029–30 was unaffected, then removed the temporary period. Verified the Observation home, grouped TBO list, opening an existing synthetic TBO, staff profile history, Overview, and the Observation and PD scheduler. Cover opened on the same staging deployment.
- The browser pass did not submit or sign an observation or test independent staff accounts. Chrome automation could not capture the full TBO editor accessibility tree reliably after opening the form.
- Staging version 5 is active on the existing pilot link. Version 3 remains available for rollback. This pass did not deploy or edit production.

## 14 December 2026

This review covers the maintained Periodic Table source. The candidate passed the local release suite. Its source has not been installed in staging or production. The historical audit and release notes below describe earlier versions.

### System boundaries

| Workflow | Source and downstream use | What was checked |
| --- | --- | --- |
| People and Classes | The year roster and allocation records identify staff by stable ID. Active subject groups replace homeroom allocations for that subject, grade and semester. Classes and teacher profiles expose these allocations. | Year inheritance and semester isolation, split groups and rotations, alias deduplication, and a concurrent allocation edit fixture. |
| Students, Rooms and Timetable | The student plan provides section counts. The room registry provides assignments and capacity. Staffing, Rooms and the timetable catalog now use the same group membership and size rules. | A saved English reassignment and a section headcount flowed through the three readers. The checks include whole-class Grade 6 Art, split PE, and Grade 8 Maths with unconfirmed stream sizes. |
| Staffing and Reports | The year plan supplies demand, eligible staff, rooms and limits. The editable Staffing projection draft is private browser storage. Reports rereads the selected year and applies that draft rather than relying on a stale Staffing view. | Shared workload tests cover both semesters, grades, subject-group counts, merged aliases, Life Skills, and separately counted duties. Staffing projections identify teaching-only loads explicitly. |
| Timetable, Cover and Duties | Cover publishes a date-scoped snapshot of the saved timetable after matching class-period demand. The duty rota separately supplies break and pickup coverage. The leave workflow generates drafts for review. | Both semester fixtures, exact cover date, leave rejection and HR override, stale edits, HR and medical exemptions, baseline credits, and cover limits. |
| People and Observations | The portal links observation identities to staff profiles. Observation records, section permissions, evidence and signing are maintained by the integrated Observation server. | Profile and direct-link permission fixtures for Middle, Elementary and administrators, record revision checks, draft access, and protected signed records. |
| Evidence uploads | Portal and Observation upload adapters use the shared Drive writer. | Lost Drive response, idempotency, sharing drift, and file quarantine in fixtures. |

### Refactor changes

- Extracted nine server source modules into `server/`. The build reproduces the Apps Script `Code.gs` bundle in a deterministic order. The release checker rejects a stale server bundle or either stale HTML bundle. Server actions, storage keys, and permissions remain compatible with the current release.
- Classes, teacher profiles, and teacher workload reporting use a shared workload calculation. Teaching and Life Skills contribute to contact. Breaks, pickup and other responsibilities retain their own measures. End of Day Duty no longer qualifies as a teaching subject when the caller supplies only its subject ID.
- Replaced six successive Probation renderer overrides with an explicit render sequence. It retains routing, the template marker, workflow controls, signatures, sharing, teacher acknowledgement, and the observation notice.
- Moved the Cover, leave intake, weekly duties, and review workflow checks into `allocation-planner/tests/`. The release suite runs from the portal source tree and requires no historical files from `outputs/`.

### What remains to verify

- Deploy the candidate to isolated staging before publishing it. Check class and roster changes feeding Staffing and Timetable in Chrome, reopen an existing synthetic Probation form to verify the render sequence and signing controls, and exercise the date-scoped Cover publication.
- Independent school and outside-school accounts are still needed for the live Google sharing and section-permission checks. A fixture verifies expected access rules but cannot establish a real account's grants. The true two-person Cover edit remains a separate staging check.
- The room scenario mapping still uses three fixed buckets. Later school years do not yet have independent room scenario overrides. A per-year migration needs an explicit mapping of existing overrides and fixtures for compatibility.
- Some Observation features outside Probation still extend earlier functions. The server modules share one Apps Script global namespace. The build now checks the source order, but further isolation requires dependency-by-dependency changes and live browser tests.
- The Apps Script editor remains a manual release surface. The local release checker fingerprints the built files but cannot attest that Apps Script received those exact bytes. The workspace is not a verified version-controlled checkout.

### Reproduce the candidate

Run these from the workspace root with Node.js.

```powershell
node allocation-planner/build-server.cjs --write
node allocation-planner/build-frontend.cjs --write
node allocation-planner/check-release.cjs
```

The final command runs the fixture suites and prints the tested deployment fingerprints. It does not write Google records or publish any release.

## Historical audit

Scope covers the portal’s five deployed source files, the local regression suites, and the older integration scripts where they help explain the live code. The separate Student Comment Builder and standalone Teacher Cover project are outside the portal release. The audit used local source and fixtures. Google service calls, production timing, and live data integrity still require an isolated deployment with representative data.

## Changes made

| Area | Finding and change | Verification |
| --- | --- | --- |
| Retired allocation workbook | Four unused browser-callable functions still read or wrote the legacy workbook and its previous allocation model. Removed the routes and their implementation. The staffing code keeps its teacher aliases. | Searched the portal and integration sources for callers. Allocation inheritance, rotations, and split group tests pass. |
| Room data | Timetable analysis generated room data for both semesters for a one-semester report. Cover publication did the same for three scenarios when it only needed one. Both now compute the applicable room data and reuse the registry. Removed two unused full-room endpoints. | Compared both semester analyser responses against a pre-change release on default and saved-data fixtures. Compared parsed responses field for field. |
| Cover setup | Saving the deficit policy now checks the same server-side editor list as the Cover workspace before it writes the policy. The check avoids opening the workbook. | Signed-out and unlisted accounts are denied in the fixture. An authorised editor can save. |
| Timetable drafts | Normal saves and Contingency maintenance now use the same storage routine. It keeps Unicode characters together across chunks and removes unused chunks after a shorter draft is saved. The existing keys and revisions are preserved. | Round-trip tests include an emoji at the chunk boundary and a shorter replacement draft. |
| Maintenance | The one-off Contingency rebuild now checks the project owner before obtaining a lock or writing allocations. | A non-owner fixture is rejected before the rebuild starts. |
| Observations | Moved the closing HTML tags after the final scripts and styles. Fixed an older migration test fixture so it supplies the school-section data expected by the current permission rules. | All seven inline scripts parse. The Observation suites pass for school-section isolation, direct links, View As, signed forms, and staff profile links. |

The main server file is 18,329 bytes smaller. The largest browser files are still about 611 KB for the portal and 1.15 MB for Observations, measured from uncompressed source. These figures describe the files, not Chrome load times.

## Remaining findings

| Priority | Finding | What would close it |
| --- | --- | --- |
| High | **Portal-wide editing authority.** Observations, Cover and leave review have explicit server-side checks. Classes, Timetable, Rooms, Students and duty changes still rely heavily on access to the school-domain deployment and validating records or revisions. A revision check protects against overwriting a newer edit. The business rule for which groups may edit which area needs to be explicit. | Agree who may read and edit each area, then enforce the matrix at the server entry points and test each role in a staging deployment. Broad school collaboration may be intentional and should be represented explicitly if it is. |
| High | **Storage capacity and consistency.** Timetables, allocations, settings and review data share Script Properties. The application chunks timetable drafts but overall storage is still bounded. Several workflows also coordinate changes across Properties, Sheets and Drive, which do not share a transaction. | Measure current usage and growth with anonymised counts. Use representative multi-year data to test capacity, concurrent saves and recovery after partial failures before choosing a storage migration. [Apps Script quotas](https://developers.google.com/apps-script/guides/services/quotas) |
| High | **Release reproducibility.** The local workspace has the five source files, earlier release copies, and migration tools. It lacks a verified version-controlled checkout and a tested build that reproduces the live Apps Script project and manifest. | Establish one canonical checkout and verify a reproducible Apps Script release in staging. Preserve rollback and record the deployed source revision. |
| Medium | **Frontend size and organisation.** The HTML files mix markup, styling, routes, reporting and state. Several behaviours are changed later by replacing previously defined functions, so source order determines which implementation runs. | Move existing behaviour into modules by workflow and bundle locally for Apps Script. Verify navigation, responsive layout, deep links and the observation editor before deleting superseded implementations. |
| Medium | **Data access and performance.** Several year-specific requests read the entire property store. Observation list and form loading already avoid some repeated service calls, while the active files still include embedded fixtures and templates. | Profile cold and warm loads with Apps Script timings and Chrome. Use those timings to target large service reads, response payloads and browser work. [Apps Script performance guidance](https://developers.google.com/apps-script/guides/support/best-practices) |
| Medium | **Uploads.** The reusable portal upload service and the Observation endpoint have different request formats, verification and retry logic. The Observation path also needs a recoverability test for the case where Drive accepts a file and the record write or verification fails. | Consolidate around a single tested implementation after checking existing links, pending retry receipts, folder sharing and the supported formats. Verify both inherited file access and cleanup in staging. |
| Medium | **Test coverage.** The local suites cover representative workflows and permissions but do not exercise every browser path, concurrent editor behaviour, Drive sharing or Google Forms delivery against the deployed application. | Run a repeatable browser suite and Google service tests against an isolated project. Include permission denials, conflicting saves, failure recovery and deployment rollback. [Apps Script client/server calls](https://developers.google.com/apps-script/guides/html/communication) |

## Local verification

- Parsed all three production server files and all eight inline JavaScript blocks.
- Ran the planner regression suite and all six Observation integration suites.
- Ran Cover fixtures for both semesters and the forms, duties and leave-review fixtures.
- Verified that the old full-room routes and legacy workbook ID are absent from the current production source.

The changes are in the local source. The audit does not establish a production performance result or certify the portal as ready for an independent review.

## Release candidate follow-up

- The shared planning write handlers now check the caller's Bayan account on the server. The school-domain collaboration policy and the narrower Cover, leave review and Observation roles are preserved.
- The Observation evidence endpoint and the general upload adapter use one Drive writer. Their existing folder IDs, attachment links and retry receipts are retained. Local tests cover duplicate saves, a lost Drive response, permission changes during upload and quarantine of a newly created file. The folder grants and file links still need verification from real Google sessions.
- The production manifest was verified in Chrome and is now included alongside the source. Run `node allocation-planner/check-release.cjs` from the workspace to check the release files, run the regression suites and print their SHA-256 fingerprints. The script does not upload files or change saved records.
- An owner-only Apps Script diagnostic, `inspectPortalPropertyStorage_`, reports approximate UTF-8 storage usage and largest values by area without returning individual keys or records. It has not run against live data.
- The Observation notification renderer now uses one implementation and resolves observation titles before drawing the list. Wider frontend restructuring and browser performance measurements remain open.

### Before changing the live deployment

Use an isolated Apps Script project with synthetic planning data, its own Cover workbook, Observation registry, record index, Drive folders and leave form. Use independent school identities for the school editor, restricted role and school viewer checks. Verify a signed-out or outside-school session separately. The test project must not refer to live storage or publish a timetable for real dates.

Run one complete workflow for each main area. Save and reload both semesters, run the timetable analysis and the Staffing scenarios, edit a room and student count, confirm and revise cover, update a duty location, submit and review leave, and open an unsigned Observation draft from its linked staff profile. Test simultaneous edits of the same row and different rows. Verify upload retry with a document and photo, including the case where Drive succeeds and the record write is interrupted. Capture cold and warm browser timings and record the tested source fingerprints.

Release only after those browser and Google service checks pass. Production remains on version 232. Preserve it for rollback and verify that deployment identity, audience and data stores still match after publishing.

## Staging implementation

- The separate [staging Apps Script project](https://script.google.com/home/projects/1Qt7wQ6SacgqTHFTQKbd4LcmUeGermcYm_CKrgpeQ5mPeNpkf1b4qYiSn/edit) has a provisioned Observation index, private fixture records, a separate Cover workbook and a staging uploads folder. The setup script checks the project ID before creating storage. The owner uses the editor-only test URL for the app. The owner-only versioned staging URL points to a setup page pending separate account testing.
- The editable browser source is now in `frontend/`. Run `node allocation-planner/build-frontend.cjs --write` to regenerate the two Apps Script HTML files. The release check verifies an exact match, including script and style order. The shared review uses a direct render path and releases its observer on refresh. The Observations workspace and staff-profile editor now share a single in-page request for the static form shell.
- The staging build substitutes the staging portal URL, points both upload handlers to a staging-only folder, uses synthetic teaching identities and Cover IDs, and blocks outgoing observation invitation emails. It leaves the live source alone. Run `node allocation-planner/build-staging.cjs <staging-exec-url>` when the staging web app URL exists.
- The draft reader supports the original and gzip formats. In local fixtures, twelve copies of a full timetable used 1,568,508 bytes of plain properties and 130,092 bytes when compressed. This is the timetable portion only. The staging bootstrap enables gzip. Production keeps writing the legacy format until a rollback release capable of reading both formats is available. Existing drafts are not rewritten in place.
- Owner Apps Script checks passed for the two-semester allocation read, room and student reads, staffing calculations, a full compressed timetable save and reload, analysis, Cover workbook, duties, leave-review access and Observation View As.
- Owner Chrome checks passed for rendering the timetable, confirming four synthetic Cover assignments and finding them in history, creating two synthetic TBO drafts, opening both directly, and allowing or denying each link correctly in the simulated roles. These drafts remain in staging for the separate account tests.
- The PDF and PNG harness verified both files in the staging folder and reused the same link on retry. Both files opened in the owner session and both required sign-in in Incognito. The actual school Viewer and outside-school account tests are pending.
- Apps Script staging exposed two issues that were corrected in the local candidate and staging source. The script parser rejected a logical assignment operator and gzip decoding required a Blob content type. The corresponding local release checks passed again.
- A real Forms submission and trigger are still pending. The owner checks ran with Drive, Sheets and school identity permissions. The full staging build requires a separate authorization for its additional services. Staging access for the two observers, independent-role and concurrency tests, and live workflow checks still remain. Production has not been deployed.
