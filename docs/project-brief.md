# Second Beginning — client review brief

Prepared 22 November 2026. This brief carries the project context into Codex and gives the client a concrete homepage to review.

## The assignment

Create the homepage for **Second Beginning**, a women's community associated with founder **Vidhi Jha**, in Nagpur. The user requested an inspiring, welcoming first impression, meaningful use of Vidhi ji's likeness, the existing logo, and the supplied community photographs. The first homepage is to be committed to the existing GitHub repository and made reviewable on Vercel. Full membership and functional requirements are still to be confirmed.

The project is separate from earlier Sunrise Tech Origin marketing work. Do not reuse Sunrise's logo, male avatar, pricing, website or phone number.

## Verified from the supplied materials

| Item | Working source | Treatment |
| --- | --- | --- |
| Brand name | Latest logo, launch invite, brochure | Second Beginning |
| Current logo | Reference 06 | Navy S, gold B, uplifting person and sunrise; preserve the original image |
| Brand line | Reference 06 | “Let's Enjoy, Jara Social Ho Jaye” — preserve the supplied spelling |
| Founder identity | Labelled Vidhi Jha biography, reference 10; founder listing, reference 20 | Vidhi Jha, with a derived portrait based only on her labelled photograph |
| Purpose | Brochure, reference 09 | Confidence, purpose, friendship and joy in a new phase of life |
| Community values | Launch materials | Connect, Learn, Inspire, Celebrate |
| City | Brochure and event invitations | Nagpur, Maharashtra; no private residential addresses |
| Contact name and number | Brochure, reference 09 | Vidhi Jha, +91 93090 19127 |
| Email | Brochure, reference 09 | secondbeginning50plus@gmail.com |
| Typical audience | Brochure and launch invitations | Primarily women 50+; one press reference says 40+, so final eligibility remains to be confirmed |
| Finding Her Voice | Press reference 01 and photograph 02 | A past community conversation about emotional wellbeing; press dated 13 October 2026 |
| Diwali community moment | Photographs 04/05 | A past celebration; no invented exact date |
| Cooking programme | Reference 23 | Shared invitation for 23 September 2026; clearly presented as a past programme |
| Launch | References 08/20 | 2 August 2026, Nagpur; not an upcoming event |

## Design direction

- A warm, editorial website: deep navy, muted gold, white and soft warm neutrals drawn from the updated logo. A gentle sage section helps separate the experiences without competing with the identity.
- The hero introduces the feeling of a new beginning, with the headline **Your next chapter starts with you.** and the Hindi supporting line **अब थोड़ा अपने लिए।**
- Vidhi ji is prominent once, in the main hero. Her story then has its own text-led section. The face is not repeated in every section.
- Authentic event photographs show the community. No invented members, results, testimonials, metrics or institutional endorsements.
- Clear calls to learn more and contact the team. Joining is a conversation rather than an unverified payment or registration flow.
- Responsive layouts recompose the content for phones; the desktop hero is not flattened into an unreadable mobile image.
- Large editorial headings, readable copy, keyboard-accessible navigation, visible focus states, native dialogs, descriptive image alternatives and reduced-motion support.

## Homepage flow

| Section | Visitor question it answers |
| --- | --- |
| Hero and Vidhi ji portrait | What is this community, and why should I keep reading? |
| Community story with original photograph | Is there room for someone like me? |
| Connection, learning, wellbeing, celebration | What might I enjoy or gain here? |
| Real moments and past programmes | What has the community actually shared? |
| Founder story | Who is behind it? |
| FAQ | Who can join, where is it and how do I start? |
| Contact section | How can I speak to a real person? |

## Reference study

These are references for useful patterns, not a claim of a ranked market leader or an exhaustive competitor count.

1. [Silver Talkies](https://silvertalkies.com/) — Indian community for people 55+. Its official site links active ageing to real members, hobbies, events and clear explanations of membership. Useful lesson: show real people and make the experience concrete before asking visitors to join. Second Beginning has its own women's-community positioning and must not borrow Silver Talkies' claims, testimonials or programme promises.
2. [Women's Connection](https://womenconnecting.org/) — relevant reference for friendship and shared experiences among women 50+. Its homepage was discoverable in search, but direct fetching was blocked during this review. It is a conceptual comparison, not a completed visual audit.
3. [Women's Institute: Lifelong Learning](https://www.thewi.org.uk/lifelong-learning) — official site makes learning approachable through specific interests and accessible formats. Useful lesson: use everyday descriptions of activities instead of abstract empowerment slogans alone.

The design is original. No competitor photographs, branding, site markup or testimonials have been copied.

## Client decisions before a final launch

1. **Audience:** is membership for women 50+, 40+, or a broader group? Can interested visitors attend before becoming members?
2. **Membership:** what are the fees, benefits, application process and person responsible for enquiries? The preview makes no free-trial or acceptance promise.
3. **Contact:** confirm the brochure phone and email as the current public contact. A separate invitation contains a different contact number; the current site consistently uses the brochure's named founder contact.
4. **Events:** provide the next confirmed dates, venues, capacity, registration rules and cancellation information. Past events are not relabelled as upcoming.
5. **Founder and images:** approve the AI-assisted portrait's likeness, the short founder description and the selected public community photographs. Supply the original full-resolution logo file if available.
6. **Language and operations:** English/Hindi/Marathi priorities; who updates events; whether a later version needs enquiry storage, WhatsApp API automation, payments or a member portal.

## Boundaries in this first version

No invented membership numbers, earnings claims, clinical service promises, testimonial quotes, JCI affiliation or partner badges. The founder biography mentions work with several organisations, but that is not evidence that they endorse this community. No donation, payment or member-login feature has been assumed. The enquiry dialog prepares a WhatsApp or email draft. The visitor reviews and sends it in the chosen app. The website does not store enquiries or send messages through an API. Basic WhatsApp click-to-chat uses the brochure number; the client should confirm it is their active WhatsApp account.

## Repository and deployment

- Repository: https://github.com/kkumarai753-maker/Second-Beginning--vidhi-jha-
- Implementation: static HTML/CSS/JavaScript, no external packages or database.
- Target: a Vercel preview in the owner's SunriseTech team.
- Search indexing: disabled for client review. Final publication/domain decisions remain separate from approving this preview.

## November 22 interaction update

The site has **two pages**: a homepage with seven content sections, and Privacy. Four experience cards open activity details before offering an enquiry. Community moments have a click-open category filter, combined keyword search, count, empty state and reset action. WhatsApp appears as a floating button, a contact link and a personalised enquiry draft. These interactions are parts of the homepage, not additional pages.
