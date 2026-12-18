# Cover release and pilot

## Production release on 13 December 2026

Tim lifted the release hold and authorized deployment before the independent staff checks. The existing production web app now serves version 233. Version 232 remains available for rollback. The deployment still runs as Tim and requires a Bahrain Bayan School account.

The local release suite passed. Tim's Chrome session loaded the live homepage, Cover and Observations. The Admin homepage displays the configured production Cover workbook, Observation index, private Observation folder and uploads folder. The tile uses the portal Admin role and leaves Drive sharing to Drive.

Outstanding staff checks are direct Observation links under separate Middle and Elementary identities, Drive Viewer access including any additional Admin viewers, and two-person Cover editing with separate authorized accounts. Run the write tests in staging.

The production Permissions page listed Tim as the only portal Administrator. Peter Duckett, Mark Allan Charles, Medhat Merabi and Oula Akawi held Administrator in the separate Observation Studio role column. After Tim approved restricting direct Drive access, Drive metadata confirmed that the Observation index and records folder have named Viewer access for those four accounts and owner access for Tim. The Cover workbook remains owner-only and the production uploads folder remains Bayan link-Viewer. Staff should use the portal links below when testing Observation section restrictions.

## Staff staging pilot

Run staff tests in the isolated staging Apps Script project. Build with `--staff-pilot` and the staging deployment's `/exec` URL. The pilot build requires Bayan sign-in and checks the staging tester list at the server entry points. Keep `STAGING|pilot-users` as a JSON array of authorized school email addresses. Add the Observation section roles and the Cover editor permissions separately in staging.

Use the [staging portal](https://script.google.com/a/macros/bayanschool.edu.bh/s/AKfycbxozKHZ_G7oyxyHQgkvHq7WxQYHOR3QOZnH7a8rW0-pMa938qKpRu6ip8f5QwsFd7c/exec) when the pilot starts. Each Subject Leader opens both the [synthetic Middle record](https://script.google.com/a/macros/bayanschool.edu.bh/s/AKfycbxozKHZ_G7oyxyHQgkvHq7WxQYHOR3QOZnH7a8rW0-pMa938qKpRu6ip8f5QwsFd7c/exec?visit=44c15dbf-3ff5-4037-a86a-8284b9f60958) and the [synthetic Elementary record](https://script.google.com/a/macros/bayanschool.edu.bh/s/AKfycbxozKHZ_G7oyxyHQgkvHq7WxQYHOR3QOZnH7a8rW0-pMa938qKpRu6ip8f5QwsFd7c/exec?visit=cadd7cfc-d882-41b6-9b22-d693985196a0), expecting access to their own section and denial for the other. An admin opens both. If prompted for an observer name, enter a display name and select **Use this name**. The Bayan sign-in determines access.

A school Viewer opens the [sample PDF](https://drive.google.com/file/d/15kgdrgVNwHT2x-WY98Kmq71RjVLYyMr9/view) and [sample photo](https://drive.google.com/file/d/1wXOHEwti-ADJQQV_MFs56pVEXhG9WQrR/view). Both should display without an access request.

The synthetic assignment is already confirmed in staging. In Cover, select Monday 14 December 2026, Semester 1, then open Cover history and find Period 2, Arabic, with Staging Teacher 01 absent and Staging Teacher 28 covering. Two authorized editors open Edit on that same row before either saves. Editor A picks Staging Teacher 02 and saves. Editor B picks Staging Teacher 03 and saves after A, without refreshing. Both replacements were verified in the picker. B should see the stale-edit warning. After refreshing, both verify that Teacher 02 is still confirmed and there is only one successful edit. Remove the synthetic row after the check.

## Staging checks

- Two Chrome sessions under Tim’s staging account opened the same confirmed lesson. The first saved Staging Teacher 02. The second attempted to save Staging Teacher 03 and received “This assignment changed. Refresh Cover history and try again.” History retained the first replacement. The temporary workbook was discarded and the original event count was verified.
- The compensation test went from 26 to 27 to 28 weekly teaching periods. An above-limit assignment required recorded acceptance. One verified extra teaching period was owed and the test balance returned to zero after recording it as compensated. Break and pickup credits had no effect on compensation. Temporary records were removed.
- Staging rehearsal covered a Wednesday absence with three proposed lessons and zero unfilled. Busy-day tests filled all lesson gaps with six fully available HR helpers for 10 absences and 12 for 20 absences, using the test timetable.

## Compensation during the pilot

Tim owns the weekly check. The Cover operator verifies completed lesson cover from the attendance record. Finance confirms the actual compensation, then Tim records the compensated periods and checks the outstanding balance in **Cover → Cover history → Teaching compensation**. For an above-limit assignment, the operator records the teacher’s acceptance before confirming cover. If the teacher declines, reopen the search for an alternative. Break and pickup credits stay in the duty ledger.

## Release gate

1. With named, authorized test accounts, verify Middle School and Elementary Subject Leaders can open their own Observation records and are denied the other section’s direct links. Verify an administrator opens both and check the permitted routes in the portal.
2. Verify the sample document and photo open for a school Viewer and are denied for a signed-out browser and an outside-school Google account. The signed-out check passed. The two independent signed-in checks are pending.
3. Repeat the conflicting Cover edit with two authorized people. Keep the data synthetic and restore the staging workbook after the test.
4. Once those checks pass, record the current production version and deploy the approved candidate to the existing production URL. Check the live home page and open Cover and Observations. Keep version 232 available for rollback.
5. With a named pilot group, run one normal day and one busy day. Check the date and coverage gaps, teacher refusals, and the compensation ledger before wider rollout.
