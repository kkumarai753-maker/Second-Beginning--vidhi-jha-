# Validation notes

Reviewed 22 November 2026.

## Automated source checks

`npm run build` passes. Six automated tests pass for Unicode/punctuation-safe enquiry URLs, the recipient, optional names, email drafts, and combined category/search matching. The command also verifies local resource paths, internal section links, unique HTML IDs, image alternative text, JavaScript syntax and the deployment JSON. There are no external JavaScript or CSS dependencies to install.

## Browser review

- Desktop preview inspected at a 1363 × 936 browser viewport.
- Phone, small-phone and tablet layouts reviewed inside 390 × 844, 360 × 800 and 768 × 1024 viewport frames. Scrollbars reduce their usable content widths; all three reported equal document and client widths, with no horizontal overflow.
- All loaded images checked in those frames; no failed images found.
- Mobile navigation opens and closes, and closes after following a section link.
- Experience cards open activity details. Choosing “I’m interested” opens the enquiry dialog with the matching interest preselected; the selection can be changed.
- Dialogs close using their close button and the Escape key. Phone enquiry dialog stays within its viewport.
- The click-open Conversations filter shows one matching highlight. Combining that filter with “diwali” shows the empty state; “Show all moments” resets the selection and query and restores all three items.
- Phone category + keyword filtering selects the Diwali moment. Filter controls and enquiry dialogs fit the phone and tablet widths without horizontal overflow.
- A press clipping opens with its correct full-size image and explanatory caption.
- The eligibility FAQ expands.
- Telephone, email and WhatsApp links use the brochure contact. A name containing an ampersand remains intact in the encoded WhatsApp draft, and the chosen learning interest is preserved. No real message was sent, and the destination’s WhatsApp account status was not independently verified.

## Scope of verification

This is browser-based visual and interaction review, not a formal accessibility audit or a physical-device test. No email delivery, CRM integration, payments, member account or registration backend is implemented or implied. The enquiry dialog opens WhatsApp or email with a draft; there is no WhatsApp Business API or automated reply service.

The client still needs to confirm eligibility, membership details, the current contact information, programme dates and final likeness/photo approvals before a final brand launch.
