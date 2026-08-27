# Brightspace Certificate Pilot

Serverless certificate prototype for Brightspace/D2L.

The pilot uses a Brightspace custom homepage widget, a release condition, HTML/CSS, and the browser's native **Save as PDF** workflow. It does not require a paid certificate service, application server, database, SCORM package, or client-side API credentials.

## Contents

- [LMS designer implementation guide](Certificate%20Automation%20-%20LMS%20Designer%20Implementation%20Guide.md)
- [Approval concept](Certificate%20Automation%20-%20Approval%20Concept.md)
- [Certificate pilot package](certificate-pilot/README.md)

## Quick start

Open `certificate-pilot/certificate-pilot.html` in a browser for the standalone preview. For Brightspace, upload the CSS and JavaScript files in `certificate-pilot/` to a course-files folder, then paste `certificate-pilot/certificate-pilot-widget.html` into a custom widget and attach the appropriate release condition.

The personalized implementation belongs in a homepage widget because Brightspace user replacement strings are not available in Content topics. The date shown by this pilot is the browser display/print date, not an authoritative Brightspace completion date.
