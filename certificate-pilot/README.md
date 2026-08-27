# Certificate pilot package

This package contains a standalone preview and a Brightspace custom-widget fragment.

## Stage test already created

The supplied Brightspace stage API was used to create an isolated test in Org Unit `82071`:

- Module: `Certificate Automation Pilot - HTML Print Test` (ID `3629090`)
- Topic: `Certificate Pilot - D2L HTML Test` (ID `3629091`)
- Topic URL: `https://umalearnstage.brightspace.com/d2l/le/content/82071/viewContent/3629091/View`
- Course-files folder: `CertificatePilot`

The CSS and JavaScript are already in that folder. The D2L topic is a delivery/print test; the personalized version should use the widget below because D2L user replace strings are not available in Content topics.

## Local preview

Open `certificate-pilot.html` in a browser and select **Save as PDF**. The preview uses a sample learner name.

## Brightspace setup

1. The `CertificatePilot` folder and its CSS/JavaScript are already present in the stage test course. For another course, create the folder and upload `certificate-pilot.css` and `certificate-pilot.js` into it.
2. Create a custom widget named `Certificate Pilot` and paste the contents of `certificate-pilot-widget.html` into the HTML Source Editor.
3. Attach a release condition to the widget based on the actual required activity. Do not choose an existing activity until the course owner confirms which completion event should unlock the certificate.
4. Add the widget to a widget-based course homepage.
5. Test once as an instructor and once as a learner account: verify it is hidden before completion, then displays the correct learner name after completion.
6. Select **Save as PDF**, choose landscape/letter if the browser does not pick it automatically, and confirm the button/help text is absent from the PDF.

The widget intentionally does not call the Brightspace API and does not store certificate records. The displayed date is the browser date at render time.

If the custom-widget menu or release-condition controls are unavailable, the Brightspace role needs the relevant widget creation/editing, widget placement, and release-condition permissions. A Brightspace administrator or approved support contact may need to perform that UI step.
