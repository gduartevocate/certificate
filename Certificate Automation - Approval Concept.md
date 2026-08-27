# Certificate Automation — Approval Concept

**Prepared:** August 27, 2026  
**Brightspace test course:** `umalearnstage.brightspace.com`, Org Unit `82071`  
**Status:** Stage pilot assets deployed; homepage widget and release-condition setup still require Brightspace UI configuration

## 1. Executive recommendation

Approve a small stage pilot using a **Brightspace-controlled, client-rendered HTML certificate**:

1. Brightspace remains the source of truth for whether the learner completed the required activity.
2. A release condition makes the certificate experience available only after that completion.
3. A custom Brightspace homepage widget renders a simple HTML certificate using the learner’s Brightspace name.
4. A small local JavaScript file supplies the display date and calls the browser’s native `window.print()` function.
5. The learner selects **Save to PDF** in the normal browser print dialog.

This meets the primary constraints for the pilot: no paid certificate vendor, no application server, no database, no API secret in the browser, and no SCORM package required.

The pilot certificate date should be labeled **Certificate date** or **Printed date**. A browser-generated date is not an authoritative activity-completion timestamp. If the date must be the recorded completion/award date, use Brightspace Awards or add a serverless verification layer in a later phase.

## 2. What was found in the provided PDF

`[ME2300 EHR Proficiency Cert.pdf](ME2300%20EHR%20Proficiency%20Cert.pdf)` is a one-page landscape PDF at 792 × 612 points, equivalent to US Letter landscape. A raw PDF structure check found an AcroForm catalog/default font resource, but no embedded `/JavaScript`, `/JS`, `/Fields`, `/Widget`, or `/XFA` entries.

The supplied file therefore appears to be static certificate artwork or a template export, not a self-populating PDF script. It can be used as the visual reference, but the proposed implementation should rebuild the certificate as HTML/CSS and use browser printing instead of depending on PDF scripting.

## 3. Proposed learner experience

```text
Learner completes required Brightspace activity
              ↓
Brightspace evaluates the release condition
              ↓
Certificate widget becomes visible on the course homepage
              ↓
Widget renders learner name + certificate date
              ↓
Learner clicks “Save as PDF”
              ↓
Browser print dialog → learner selects Save to PDF
```

The certificate is intentionally generated at the point the learner views/prints it. There is no server-side copy in the pilot.

## 4. Why this is the recommended first implementation

Brightspace supports custom homepage widgets, external CSS/JavaScript files, and release conditions on widgets. Brightspace replace strings are evaluated in tools such as course homepage widgets; `{UserName}` can provide the learner’s full name or login name, while `{OrgUnitId}` can identify the course. D2L also documents that user replace strings are unavailable in Content topics, so the pilot should use a homepage widget rather than relying on a raw HTML Content page to inject the student name.

The browser already provides the required PDF step. `window.print()` opens the print dialog, and CSS `@media print`/`@page` rules can create a clean Letter-landscape output while hiding the LMS-facing controls.

This keeps the moving parts small:

- Brightspace: completion logic, visibility, learner context
- HTML/CSS: certificate layout
- JavaScript: date formatting and print button
- Browser: PDF creation

## 5. Candidate approaches

| Approach | Cost target | Strength | Main limitation | Recommendation |
|---|---:|---|---|---|
| Brightspace custom widget + HTML/CSS + native print | $0 | Simplest; no server, API, SCORM, or vendor | Certificate date is client-generated; homepage widget rather than a direct module page | **Pilot** |
| Brightspace Awards with the existing PDF/template | Existing Brightspace capability; verify entitlement | Native release conditions, award date, learner award record, certificate PDF, and certificate ID support | Less custom control over the rendering experience; depends on Awards permissions/configuration | **Production fallback / formal certificates** |
| SCORM certificate package | $0 in licensing if built internally | Can report completion through the LMS and can render inside a content module | Requires manifest/runtime code and careful completion handling; unnecessary for a one-page certificate | Do not use for the first pilot |
| LTI 1.3 + Cloudflare Worker + HTML | Likely $0 at low volume; verify account limits | Direct module link, secure launch identity, reusable across courses, no dedicated server | Requires LTI registration, OIDC/JWT validation, key management, and a Worker | Phase 2 if direct module placement is required |
| Brightspace API + browser app | $0 in software if self-hosted serverless | Can read authoritative content completion dates and automate administration | Credentials/tokens must never be placed in client-side HTML; OAuth and permission design are required | Later, only when authoritative data is needed |

## 6. Brightspace configuration for the stage pilot

The first API-backed stage test is complete in Org Unit `82071` (`Giovanni Duarte_Sandbox`):

- Root module created: `Certificate Automation Pilot - HTML Print Test` (module ID `3629090`).
- File topic created inside it: `Certificate Pilot - D2L HTML Test` (topic ID `3629091`).
- CSS and JavaScript uploaded to the course-files folder `CertificatePilot`.
- Direct test URL: `https://umalearnstage.brightspace.com/d2l/le/content/82071/viewContent/3629091/View`.

This proves that the certificate assets can be placed in Brightspace through the supplied stage API access. It does not yet prove personalized name replacement in a Content topic; D2L documents user replace strings as unavailable there. The remaining learner-facing test is the custom homepage widget below.

Create or use a test module in Org Unit `82071` with:

1. A clearly named test activity, for example `Certificate Pilot — Required Activity`.
2. Completion tracking configured for that activity.
3. A release condition that unlocks the certificate experience after the activity is completed. Suitable condition types include **Completed content topic**, **Visited content topic**, **Completed checklist**, **Quiz score**, or **Assignment submission**, depending on the real business rule.
4. A custom widget named `Certificate Pilot` added to the course homepage.
5. The widget set to display only when the release condition is met.
6. Course-level or organization-level storage for the JavaScript/CSS files. D2L documents both options; organization-level Public Files is preferable once the widget is reused across courses.

The widget’s HTML will use a text node such as:

```html
<span id="certificate-recipient">{UserName}</span>
<span id="certificate-date"></span>
<button id="print-certificate" type="button">Save as PDF</button>
```

The external JavaScript will:

```js
document.querySelector('#certificate-date').textContent =
  new Intl.DateTimeFormat(undefined, {
    year: 'numeric', month: 'long', day: 'numeric'
  }).format(new Date());

document.querySelector('#print-certificate').addEventListener('click', () => {
  window.print();
});
```

The CSS will define `@page { size: letter landscape; margin: 0; }`, style the certificate at a fixed landscape ratio, and hide the button and instructional text under `@media print`.

**Important validation:** confirm that `{UserName}` resolves to the desired display name for the test learner. D2L documents it as the full name or the username entered to log on, so the exact behavior should be verified against the institution’s Brightspace configuration. Do not accept a student-entered name as a substitute.

## 7. Date and record integrity decision

There are three different dates that should not be conflated:

- **Activity completion date:** when Brightspace records the required activity as complete.
- **Award date:** when Brightspace issues a native award.
- **Certificate/printed date:** when the HTML page is rendered or printed.

The zero-server widget can reliably display only the third date. Browser storage could make it appear stable for one device, but it is not an authoritative record and can be cleared or changed. Therefore:

- Use the widget for low-risk proficiency acknowledgements where the certificate is a convenience document.
- Use Brightspace Awards when the certificate should have a Brightspace-managed issue date, learner award record, optional certificate ID, and native PDF output.
- Use a Cloudflare Worker/API integration when the certificate must show the exact Brightspace `CompletionDate` for a specific topic or when administrative verification/batch processing is required.

## 8. Brightspace Awards assessment

Brightspace Awards can automatically issue badges or certificates based on release conditions. D2L’s certificate-template workflow supports uploaded PDF forms and replacement strings including `{CertificateID}` and `{AwardDateShort}`. D2L also states that earned certificate PDFs are protected from editing.

This is the strongest operational choice for formal certificates and may already be included in the Brightspace environment. It should be tested before building a custom API workflow:

1. Upload or select the certificate template.
2. Create a certificate award.
3. Attach the same completion release condition.
4. Issue one test award.
5. Confirm name, date, layout, learner access, revocation behavior, and whether the resulting PDF meets the desired branding.

If this native test passes, it is likely the lowest-maintenance production option even though the learner-facing custom HTML remains useful as a lightweight pilot or preview.

## 9. API assessment

The API notes supplied for this project contain credential-like App/User identifiers and keys. They are not included in this document and must not be embedded in HTML, JavaScript, SCORM packages, public files, Git repositories, or URL query strings.

D2L’s current Developer Platform documentation recommends OAuth 2.0. The API documentation identifies these relevant capabilities:

- `GET /d2l/api/lp/(version)/users/whoami` for the calling user context.
- Content completion reads under `content:completions:read`, including the completion for a specific topic and user. The returned object includes `CompletionDate`.
- Awards PDF retrieval under `GET /d2l/api/bas/(version)/issued/certificates/(issuedId)/pdf`.
- Awards issuance under `POST /d2l/api/bas/(version)/orgunits/(orgUnitId)/issued/`, subject to the appropriate permissions.

An API implementation should run in a serverless Worker or another protected backend. The browser should receive only the minimum certificate data needed for rendering. If the supplied credentials are live, rotate/revoke them before testing; D2L’s OAuth documentation says compromised application credentials should be replaced by deleting the application and registering a new one.

## 10. LTI 1.3 / Cloudflare phase-2 option

If the final requirement is specifically “a certificate link inside a Brightspace content module,” an LTI 1.3 tool is the cleanest standards-based path. Brightspace can pass user name, email, user ID, course, and role according to deployment security settings. A Cloudflare Worker can handle the OIDC/JWT launch and return the HTML certificate directly, without a dedicated server or database.

Cloudflare’s current documentation lists a Workers Free allowance of 100,000 requests per day and Pages static assets as free/unlimited; Pages Functions count against the Workers request quota. This is likely sufficient for a small certificate workflow, but usage and account terms should be rechecked before production approval.

The Worker should validate the LTI launch and use only the claims needed for the certificate. It should not trust arbitrary `name` query parameters or expose Brightspace API secrets to the browser. Add API-based completion verification only if the certificate date must be tied to Brightspace’s recorded completion.

## 11. Acceptance criteria for the pilot

The stage pilot is successful when all of the following are true:

- Before the required activity is complete, the certificate widget is not available to the test learner.
- After completion, the widget becomes available without an administrator manually issuing a document.
- The certificate displays the correct Brightspace learner name.
- The certificate displays a readable date and the date label is not misleading.
- The output is one US Letter landscape page with the intended visual hierarchy.
- The browser print dialog produces a usable PDF in Chrome and Edge.
- Screen-only controls disappear from printed output.
- Refreshing the page does not change the learner name or course title.
- A second test learner cannot see the first learner’s name.
- No API key, access token, or user credential appears in page source, JavaScript, or network URLs.
- The course owner can update the layout by replacing the CSS/HTML asset without changing the completion rule.

## 12. Approval requested

The remaining approval/request is:

> Build and test a non-production certificate pilot in Brightspace stage course Org Unit `82071` using one release condition, one custom widget, and local HTML/CSS/JavaScript. The pilot will use browser-generated PDF output and will not store certificate records or call the Brightspace API. Production approval will be requested separately after the pilot confirms name resolution, print quality, and the required date semantics.

## 13. Research sources

- [D2L — Automatically customize course content using replace strings](https://community.d2l.com/brightspace/kb/articles/12463-automatically-customize-course-content-using-replace-strings)
- [D2L — Create a custom widget](https://community.d2l.com/brightspace/kb/articles/3312)
- [D2L — About release conditions](https://community.d2l.com/brightspace/kb/articles/23554)
- [D2L — Track content completion and participation](https://community.d2l.com/brightspace/kb/articles/34745)
- [D2L — Create and manage awards](https://community.d2l.com/brightspace/kb/articles/2717-create-and-manage-awards)
- [D2L Developer Platform — Awards API](https://docs.valence.desire2learn.com/res/awards.html)
- [D2L Developer Platform — Course content and completion API](https://docs.valence.desire2learn.com/res/content.html)
- [D2L Developer Platform — OAuth 2 authentication](https://docs.valence.desire2learn.com/basic/oauth2.html)
- [D2L — LTI Advantage 1.3](https://community.d2l.com/brightspace/kb/articles/23660-lti-advantage-v1-3)
- [Cloudflare — Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [Cloudflare — Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
- [MDN — `window.print()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/print)
- [MDN — Printing CSS](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Printing)
