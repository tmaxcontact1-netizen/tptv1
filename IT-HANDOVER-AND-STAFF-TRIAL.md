# The Periodic Table · IT handover and staff trial
14 December 2026 · Bahrain time

## Release and recovery evidence

| Check | Result |
| --- | --- |
| Apps Script rollback | Switched the existing staging deployment from version 5 to version 3. Google confirmed the switch and the same pilot URL loaded in Chrome with Home, Cover, Rooms and Observations. |
| Return to trial build | Switched the same deployment back to version 5. Google confirmed version 5. The pilot URL loaded again and Cover and Cover History opened. |
| Sheets data recovery | Made a separate copy of the synthetic staging Cover workbook with direct sharing left unchecked. Changed `Portal cover records!A1` from `Record type` to a drill marker, checked the changed cell, then restored the preceding revision through Google Sheets Version History. Verified the original header and surrounding synthetic records were visible again. Moved the disposable copy to Trash. The linked staging workbook was read only during the drill. |
| Local release suite | Ran `node allocation-planner/check-release.cjs`. Passed, including stale Cover edits, role and direct-link checks, upload retry and sharing drift, and room-year isolation. |
| Recovery limits | The Sheets drill covers an accidental edit to an existing workbook. Restoring a lost workbook under a new ID, restoring Observation Drive records and their index together, and restoring Apps Script properties have yet to be rehearsed. |
| Production | Outside the scope of this exercise. No production deployment, storage, access, or records were changed. |

[Staging pilot](https://script.google.com/a/macros/bayanschool.edu.bh/s/AKfycbxozKHZ_G7oyxyHQgkvHq7WxQYHOR3QOZnH7a8rW0-pMa938qKpRu6ip8f5QwsFd7c/exec) · [Staging Apps Script project](https://script.google.com/home/projects/1Qt7wQ6SacgqTHFTQKbd4LcmUeGermcYm_CKrgpeQ5mPeNpkf1b4qYiSn/edit)

## What IT operates

| Area | Source and operational dependency |
| --- | --- |
| Planning and staffing | Apps Script year and semester stores hold Classes, People, Students, Timetable and room settings. Rooms inventory is shared. Per-year and per-semester room settings feed Timetable, Staffing and Rooms. |
| Cover and duties | The approved timetable snapshot and weekly duty rota determine demand for the selected day. The Cover workbook holds workflow records and history. The leave Form submit trigger feeds the review queue. The Thursday trigger prepares next week's duty review when installed. Approval generates draft cover for review. |
| Observations | Integrated Apps Script server and renderer use the private observation index, record files and access registry. Teacher IDs link history to People. Subject Leaders are scoped by school section, and administrators have cross-section access. |
| Uploads | Separate Drive folder. Server checks the signed-in editor and checks folder sharing before creating an upload. School link Viewer access applies to the upload folder. Observation storage has its own private access policy. |
| Accounts and operating ownership | Portal roles, Google deployment access, Drive permissions and trigger ownership are distinct. Before rollout, IT should record the deployment owner, backup operator, Form owner, trigger owners, approved admins and escalation contact. Verify the second operator can access the project, assets and release history with their own account. |

### Staging storage for administrators

The staging storage tile exposes these links to authorised admins. Treat the links as internal.

- [Staging root](https://drive.google.com/drive/folders/1ATngdsorpMgEUAPohr_LiXIcS1qn1Z4_)
- [Cover workbook](https://docs.google.com/spreadsheets/d/1a-SGqcCHhZ0SBhcUIAwagXIhJUAl8RiTk56uaqKa6hw/edit)
- [Observation index](https://docs.google.com/spreadsheets/d/1d8YtAe6gduEgqyBKUxSZanC7GjPJDixKe81nByT5Hd8/edit)
- [Private observation records](https://drive.google.com/drive/folders/1qFrSOMWo7GW0EXoGe7lurAmb4Kka8Smu)
- [Synthetic uploads](https://drive.google.com/drive/folders/1PfHQHLoJBsJEJYaooZiQV6BNvrj1Itzi)

## Release runbook

1. Record the source revision or artifact hashes, exact deployment URL, active version, execution identity and audience. This workspace had no Git checkout available to verify. IT should establish a canonical repository and keep the release files and manifest together.
2. Run the local release suite. Build the candidate against the staging URL with `node allocation-planner/build-staging.cjs <staging-exec-url>`. Verify storage targets are staging-only before install. Keep the manifest, server files and both HTML files from the same build.
3. In Apps Script use **Deploy → Manage deployments → Edit** on the existing staging pilot deployment. Deploy a new version and record the build. Use a fresh Chrome tab and test the pilot URL. Check role boundaries, Cover, Rooms, Observations, and the installed trigger configuration.
4. For rollback, use the same deployment editor and select the known-good version. Preserve execution identity and audience. Reopen the same link, check data reads and critical workflows, then mark the incident and version in the release record. Code rollback leaves storage as it was. Rehearse storage compatibility before depending on any older version.
5. Check Apps Script **Executions** after release or an incident. Capture timestamp, workflow, version, and error message. Avoid including staff records or credentials in screenshots or incident tickets.

## Data recovery runbook

- **Bad Sheets edit.** Stop edits to the affected staging store. Copy the current state if it contains later valid changes. In Sheets use **File → Version history → See version history**. Preview the target revision and verify the data, then restore. Prefer targeted recovery if a full revision would overwrite later valid edits. Verify the record and its history in the portal.
- **Missing file or wrong storage target.** Recover into an isolated environment first. Inventory workbook and folder IDs, record file IDs, index entries, upload links, and effective access. If a restored copy has a new ID, test the remapping in staging and compare record counts, stable IDs and representative links before allowing edits. Recheck Drive access and trigger targets. Keep the pre-restore state until verified.
- **Observation records or Apps Script state.** Back up and restore the index, record files, and registry as a matched set. Capture versioned exports of year/semester stores and relevant script configuration separately from the code. Verify section permissions, signed record history, attachments, and year isolation after a rehearsal. Store backup copies in an IT-controlled location with restricted access and document retention and restore ownership. Chrome browser drafts should be treated separately from shared saved plans.

## Staff acceptance tests

Tim prepares one authorised Middle Subject Leader, one Elementary Subject Leader, one Admin, one Bayan upload Viewer without record-edit access, two authorised Cover editors on separate devices or Chrome profiles, and one outside-school session. The same volunteers may fill compatible roles. Do not exchange passwords. Tim shares only the staging pilot and synthetic links privately, after checking tester access. No invitations were sent as part of this rehearsal.

### 1. Observation section permissions

1. Admin opens staging **Observations → View Observations** and locates one clearly synthetic TBO in Middle and one in Elementary. From each record copy the normal portal record link. Use those two exact links for every tester. Avoid a share link intended to grant access independently of section membership. Confirm both links open for Admin and write down the record titles and sections.
2. Middle tester signs into their own Bayan account in a clean profile. Open **Observations → View Observations**, then the Middle direct link. The Middle fixture must open. The Elementary fixture must be absent from listings and its pasted direct link must deny access without displaying record contents. Repeat the negative check via **Teacher History** or the teacher's People profile.
3. Elementary tester repeats the same checks in reverse. The Elementary fixture must open. The Middle fixture must be absent and its direct link denied. Neither tester should see the admin permission controls.
4. Admin opens both links again. A signed-out or outside-school session should be blocked from staging and from private Observation storage. Report each result by role and fixture label.

### 2. Drive permissions

1. Admin selects a synthetic document and photo from **Staging Storage → Test uploads**. Verify each opens the matching file and belongs to that folder. Copy the two file links. For each file, check in Drive that the relevant Viewer access comes from the parent folder and that general access is school-only. Use a synthetic PNG/JPG and PDF if fresh fixtures are needed.
2. The ordinary Bayan Viewer opens the two direct Drive file links. Both should preview without an access request. The Viewer should have no edit capability. Give them the authorised staging private Observation link solely as a negative test. It should be denied.
3. Open the two upload links signed out and in a profile signed into only an outside-school account. Both should require Bayan sign-in or deny access. A sign-in prompt by itself is insufficient for the outside-school check, so complete sign-in with the outside account and verify the denial.
4. Have an authorised admin open the staging storage links as a Viewer where they have no ownership or edit grant. Check the storage tile stays hidden for a non-admin and private storage rejects an unlisted account even by direct URL.

### 3. Simultaneous Cover edits

1. Admin opens staging **Cover → Cover History**, selects a date in the week beginning **13 December 2026**, and identifies the reserved synthetic assignment. The staging workbook contains confirmed synthetic cover for **Sunday 13 December**. Agree on one exact date, lesson or duty, period, and original assignee. Record the original state before either tester edits.
2. Both editors open that exact history row before any save. Pick two different eligible substitutes for the same assignment. Editor A saves first. Without refreshing, editor B attempts the competing save from the old view. Record both responses.
3. Reload both sessions. There must be one active assignment, no silent overwrite, and an intelligible stale-edit or conflict message. Confirm in history that A's change is attributable and B created no duplicate. Refresh B, reopen the current row, and verify B can make an intentional authorised change with the latest data.
4. If there is another synthetic lesson at the same time, try assigning the already-booked teacher to it. Verify the teacher is excluded or the save is rejected. Admin restores the original active assignee using the workflow and checks that trial changes remain traceable in history.
5. Have the daily Cover operator independently use a fresh synthetic absence from the correct date through Draft, Confirm and History. Check the timetable, applicable duties and exclusions. Void or reopen the disposable assignment when done. Use no real staff absence data.

Record each result with test number, role, date/time, browser, fixture label, expected result, actual result and Pass/Fail. Stop rollout for an out-of-section disclosure, an upload viewable outside school, a silent lost update or a double-booked teacher. Remaining audit sign-off includes naming the accountable IT operator and documenting backups, retention and the independent recovery checks.
## Joint Timetable Builds

In Timetable Setup, open Review And Build, then Straight Semester Swap. Start From Zero prepares both lesson queues from Classes. Saved meetings, the bell schedule and approved room eligibility constrain the run. Check Constraints reports candidate start times before the full solve. The full solver checks occupancy, taught-period limits, linked groups and both directions of each swap. Draft saving runs the timetable validators again and creates two named drafts in one write.

Compare With Other Lessons Flexible keeps the selected rotations and meetings fixed while allowing other lessons to run at different times between terms. It is a read-only comparison. A complete comparison displays swap slots, core timing and approved room changes. A build that proves the current rules conflict displays its strongest available evidence, including the blocked period and a sufficient set of fixed commitments when the period check can isolate them.

Regression coverage lives in `tests/timetable-hard-rules-check.cjs` and is included in `check-release.cjs`. It covers a required room alternative, meeting conflicts, matching across terms, stable placement comparisons and paired draft writes with stale-source protection.

