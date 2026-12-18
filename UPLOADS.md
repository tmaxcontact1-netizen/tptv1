# Document and photo uploads

The planner currently has no attachment fields. The upload code is private to Apps Script and provides no general-purpose upload URL or browser-callable test endpoint.

## Folder and deployment

- Destination [The Periodic Table — Documents and Photos](https://drive.google.com/drive/folders/1KSA8rHBT77JZqFE9dwcM6SJL5-z8Jmw7).
- Use Drive API v3 in Apps Script under **Services → Add a service → Drive API**, identifier `Drive`. On a standard Google Cloud project, also enable the Drive API in that project.
- The deployment owner must approve any additional Google authorization from the editor. Keep the existing deployment identity and audience. After the editor harness passes, release a new version of the existing web app.
- A new folder should have only the owner and the `bayanschool.edu.bh` **Viewer** permission with discovery turned off. The service checks all effective permissions on the folder before each upload and checks the uploaded file before saving its link. Additional grants, including other domains or a public link, pause uploads.

## Connecting a future attachment field

Call a **record-specific save function** with `google.script.run` and its existing record data. Do not expose `savePeriodicAttachment_` directly. Have the save function validate the entire record, resolve its canonical record key, and pass a server-defined adapter to `savePeriodicAttachment_(request, recordKey, adapter)`. Use the same authorization check used by the record’s normal save path. It runs under the script lock and should not try to acquire that lock again.

Optional attachment input:

```js
{
  requestId: "stable UUID for this save",
  name: "example.pdf",
  mimeType: "application/pdf",
  base64: "raw base64 without a data URL prefix"
}
```

Show **PDF, JPEG or PNG · up to 5 MB** beside the field. The exact byte limit is 5,242,880. Check size in the browser before reading the file. The server checks extension, reported MIME type when present, decoded size, and the file signature. Omitting the attachment input should call the existing record save path and preserve any stored link.

The adapter supplies `assertCanEdit(actor, key)`, `readReceipt(key, requestId)`, `reserve(key, requestId, {id, fingerprint})`, and `commit(key, requestId, attachment)`. Persist reservations with the record or in its transaction log before touching Drive. Commit the normal fields, verified attachment URL and completed request together. On duplicate commit, return the original response without overwriting a newer record. The attachment returned to the adapter is `{id, url, name, mimeType, size}`. A future button should render **Open file** from the saved `url` after success.

Disable Save while a request is pending. On errors, re-enable it and retain the record fields, selected file and request ID. Generate a new request ID only when starting a different save. If Drive succeeded and the record save is uncertain, the reserved ID allows the retry to reuse the original file. Keep an audit of pending reservations so an administrator can review abandoned files. Remove an abandoned file only after checking that no record points to it.

## Test harness

Run `testPeriodicUploads_` from the Apps Script editor using an account already listed as a Cover editor. It writes only two synthetic records into Script Properties. It logs the PDF and PNG attachment objects, including Drive links. It uploads each file twice with the same request ID and checks that the second call returns the original link. It validates folder location and the effective inherited Viewer permission for each file without granting permissions on the files.

Open the two logged links as the school owner, a different school user with Viewer access only, a signed-out visitor, and a signed-in outside-school user. The first two should open the matching files and the last two should be denied. Do not request access when checking denial. Record what was actually observed for each identity.
