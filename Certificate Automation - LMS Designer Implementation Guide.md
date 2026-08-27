# Certificate Automation - LMS Designer Implementation Guide

## Purpose

This guide explains the recommended Brightspace Awards implementation and the optional custom HTML certificate pilot that has already been built and placed in the Brightspace stage course. Brightspace Awards should be used for formal certificates because it handles the eligibility rule, issue date, learner award record, downloadable PDF, and revocation. The custom homepage widget remains available as a zero-server visual fallback.

The recommended Awards workflow also requires no paid certificate product, server, SCORM package, or Brightspace API call. It uses the Brightspace capability already visible in the supplied screenshots. The native workflow depends on the Awards permissions and configuration enabled by the institution.

## Stage course and test items

**Stage course:** [Giovanni Duarte_Sandbox](https://umalearnstage.brightspace.com/d2l/home/82071)  
**Org Unit:** `82071`

The following items were created without changing the existing course content:

- Module: `Certificate Automation Pilot - HTML Print Test` (ID `3629090`)
- Content topic: `Certificate Pilot - D2L HTML Test` (ID `3629091`)
- [Open the D2L HTML test topic](https://umalearnstage.brightspace.com/d2l/le/content/82071/viewContent/3629091/View)
- Course-files folder: `CertificatePilot`
- Uploaded runtime files: `certificate-pilot.css` and `certificate-pilot.js`

The content topic is only a file-delivery and print test. It may show `{UserName}` literally because D2L does not support user replacement strings in Content topics. The personalized certificate must be implemented as a homepage widget.

## What the LMS designer must decide first

Before attaching the release condition, confirm:

1. Which exact activity unlocks the certificate.
2. What counts as completion: visiting a topic, completing a content topic, submitting an assignment, passing a quiz, or another event.
3. Whether the certificate date should mean the date the learner prints it or the official Brightspace completion/award date.
4. Which learner test account will be used to verify the result.
5. Whether this is an official Brightspace Award or only a convenience document. Use the native Award for official records and the HTML widget only when the visual fallback is appropriate.

Do not attach the release condition to an existing activity until the course owner confirms the intended activity and completion rule.

## Implementation steps

### Recommended path: native Brightspace Award

The supplied screenshots show an Award named Electronic Health Records (EHR) Proficiency with these two triggers:

- Week 2 Lesson 1 Assignment: score greater than or equal to 79.5%
- Week 2 Lesson 1 Assessment: score greater than or equal to 79.5%

Configure the production version as follows:

1. Open Awards from the course navbar or Course Admin > Awards.
2. From Course Awards, select Add Award to Course and create or edit a Certificate award.
3. Enter the approved certificate name, description, criteria, issuer information, and expiry setting. Use Never when this proficiency certificate does not expire.
4. Upload a Brightspace-compatible branded PDF template. Test the supplied ME2300 PDF before treating it as a template; it appears to be static artwork and may need Brightspace replacement fields.
5. Open Edit Properties for the certificate and attach the two score-based release conditions. Confirm that all required conditions must be met.
6. Test with a learner account that receives at least 79.5% on both activities.
7. Confirm that Brightspace issues the Award, records the official award date, displays the learner’s name, and provides the generated PDF from the learner’s Awards area.
8. Confirm that course staff can review the Award and revoke it when required.

Brightspace certificate templates can support fields such as learner name, award date, expiry date, and certificate ID. The template must be tested for text fit and branding before production use. See the Brightspace Awards documentation linked below.

### Optional fallback: custom HTML widget

### 1. Confirm the course-file assets

In the stage course, go to **Course Admin > Manage Files > CertificatePilot** and confirm that both files are present:

- `certificate-pilot.css`
- `certificate-pilot.js`

The files are already uploaded in the stage course. If this is copied to another course, create a `CertificatePilot` folder and upload both files without changing their names or capitalization.

D2L documents course-level storage and external CSS/JavaScript references for custom widgets in [Create a custom widget](https://community.d2l.com/brightspace/kb/articles/3312).

### 2. Create the custom widget

1. Open the course homepage.
2. Select **Course Admin > Widgets**.
3. Select **Create Widget**.
4. Use the name `Certificate Pilot`.
5. Add a short description such as: `Displays a completion-based certificate that learners can save as a PDF.`
6. Open the **Content** tab and switch to the **HTML Source Editor**.
7. Copy and paste the complete contents of [certificate-pilot-widget.html](certificate-pilot/certificate-pilot-widget.html).
8. Save the widget.

The widget references the course files with these Brightspace replacement-string paths:

```html
<link rel="stylesheet" href="{OrgUnitPath}/CertificatePilot/certificate-pilot.css">
<script src="{OrgUnitPath}/CertificatePilot/certificate-pilot.js"></script>
```

If the course does not expand `{OrgUnitPath}` correctly, obtain the Course Offering Path from **Course Admin > Course Offering Information** and use that path instead. For the current stage course, the known path is:

```text
/content/enforced/82071-GiovanniDuarte_Sandbox/CertificatePilot/
```

Keep the widget's `{UserName}` and `{OrgUnitName}` replacement strings intact. `{UserName}` supplies the learner's Brightspace name in the widget.

### 3. Attach the release condition

Edit the `Certificate Pilot` widget and open its **Release Conditions** tab.

1. Select **Create and Attach** or **Attach Existing**.
2. Select the condition that matches the approved completion rule.
3. If using the required activity, use **Content - Completed content topic** when completion of a Content topic is the intended trigger.
4. Use **Assignments - Submission to Assignment**, **Quizzes - Score on a Quiz**, or another condition only when that is the approved business rule.
5. Select **All conditions must be met** if multiple conditions are required.
6. Save and close the widget.

D2L release conditions control visibility and are available for custom widgets. See [About release conditions](https://community.d2l.com/brightspace/kb/articles/23554-about-release-conditions).

### 4. Add the widget to the homepage

The course homepage must be widget-based.

1. Open the course homepage editor or homepage management area.
2. Add the `Certificate Pilot` widget to an appropriate region.
3. Save the homepage.
4. Do not replace or remove existing widgets as part of this pilot.

D2L notes that custom widgets can only be added to a widget-based homepage. The custom-widget documentation also describes the available widget security and sandbox settings.

### 5. Test the learner experience

Test with a learner account, not only an instructor account:

#### Before completion

- The learner cannot see the certificate widget.
- Existing course content is unchanged.

#### After completion

- Complete the approved activity using the selected learner account.
- Refresh or revisit the course homepage.
- Confirm the widget appears.
- Confirm the learner's own name appears on the certificate.
- Confirm another learner cannot see the first learner's name.
- Confirm the course title is correct.
- Confirm the date is readable.

#### PDF output

- Select **Save as PDF**.
- Use Letter and landscape orientation if the browser does not select them automatically.
- Confirm the result is one page.
- Confirm the button and help text do not appear in the PDF.
- Test in both Chrome and Edge if both browsers are supported by the institution.

The print action uses the browser's native [`window.print()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/print) behavior and print-specific CSS.

## Troubleshooting

### The widget is not visible

Check that:

- The homepage is widget-based.
- The correct widget instance was added to the homepage.
- The release condition is attached to that widget.
- The learner completed the exact activity selected in the condition.
- The activity itself has completion tracking enabled when required.

### `{UserName}` appears instead of the learner name

This usually means the HTML was placed in a Content topic instead of a homepage widget, or the replacement string was altered. D2L identifies user replacement strings as unavailable in Content topics but available in tools such as homepage widgets. See [Automatically customize course content using replace strings](https://community.d2l.com/brightspace/kb/articles/12463-automatically-customize-course-content-using-replace-strings).

### The certificate is unstyled

Check the browser's developer console and confirm that these files load successfully:

```text
/content/enforced/82071-GiovanniDuarte_Sandbox/CertificatePilot/certificate-pilot.css
/content/enforced/82071-GiovanniDuarte_Sandbox/CertificatePilot/certificate-pilot.js
```

Also confirm the folder and file names are case-sensitive and that the widget uses the correct Course Offering Path.

### The print button does not respond

Confirm that `certificate-pilot.js` loads. If the widget is sandboxed or scripts are restricted by the institution's Brightspace security settings, contact the Brightspace administrator and ask whether the widget may execute its own JavaScript or open the print dialog. The widget has a fallback to the current-page print command, but browser security may still prevent a new print window.

### The date is not the completion date

That is expected for this zero-server pilot. The displayed date is the browser date when the certificate is viewed or printed. If the certificate must contain Brightspace's authoritative completion or award date, use Brightspace Awards or a protected serverless/API phase instead of treating the browser date as an official record.

## Required Brightspace permissions

The LMS designer may need permissions for:

- Viewing and creating course Awards.
- Uploading and managing certificate templates in the Awards tool.
- Creating and attaching release conditions to Awards.
- Creating and editing custom widgets.
- Managing or placing widgets on the course homepage.
- Managing course files.
- Creating and attaching release conditions.
- Editing the course homepage or homepage layout.

If one of these options is missing, request the step from a Brightspace administrator rather than changing role permissions independently.

## Production handoff

After the stage test succeeds:

1. Confirm the final certificate wording, logo, course title, issuer information, and date behavior.
2. Use the native Brightspace Award for the official production certificate when the template and learner test pass.
3. If the native template cannot meet the visual requirement, use the custom HTML widget as the approved fallback and label its date as a printed/certificate date.
4. If reused across courses, share or copy the Award according to Brightspace permissions and separately move the HTML fallback assets to organization-level Public Files when needed.
5. Keep API credentials, `.env` files, and administrator keys out of course HTML, JavaScript, public files, and GitHub.

The implementation files and approval rationale are in the [certificate-pilot package](certificate-pilot/README.md) and [Certificate Automation - Approval Concept](Certificate%20Automation%20-%20Approval%20Concept.md).
