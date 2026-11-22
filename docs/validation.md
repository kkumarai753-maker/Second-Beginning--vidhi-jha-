# Validation notes

Reviewed 22 November 2026.

## Automated source checks

`npm run build` passes. The command verifies local resource paths, internal section links, unique HTML IDs, image alternative text, JavaScript syntax and the deployment JSON. There are no external JavaScript or CSS dependencies to install.

## Browser review

- Desktop preview inspected at a 1363 × 936 browser viewport.
- Phone, small-phone and tablet layouts reviewed inside 390 × 844, 360 × 800 and 768 × 1024 viewport frames. Scrollbars reduce their usable content widths; all three reported equal document and client widths, with no horizontal overflow.
- All loaded images checked in those frames; no failed images found.
- Mobile navigation opens and closes, and closes after following a section link.
- Experience links open the enquiry dialog with the matching interest preselected; the selection can be changed.
- Dialogs close using their close button and the Escape key. Phone enquiry dialog stays within its viewport.
- The Conversations filter shows one matching community highlight; All moments restores the collection.
- A press clipping opens with its correct full-size image and explanatory caption.
- The eligibility FAQ expands.
- Telephone and email links use the brochure's contact details. No real enquiry was sent as part of testing.

## Scope of verification

This is browser-based visual and interaction review, not a formal accessibility audit or a physical-device test. No email delivery, CRM integration, payments, member account or registration backend is implemented or implied. The contact form opens a draft in the visitor's email application.

The client still needs to confirm eligibility, membership details, the current contact information, programme dates and final likeness/photo approvals before a final brand launch.
