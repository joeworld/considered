# Writing gate

Run on user-facing text: marketing pages, UI copy, onboarding, emails, docs, README, release notes, PR descriptions shared outside the team.

## Claims

- Every claim of speed, security, savings, scale, popularity or results has evidence the user can point to. Remove or soften the rest.
- No invented testimonials, logos, user counts, ratings or awards.
- Comparisons with competitors are fair, dated and checkable (`marketingskills/competitors` has the rules for comparison pages).
- Nothing promises a feature that is not built.

## Voice and positioning

- The text matches the voice in `.agents/product-marketing.md`, if it exists.
- It uses the customer's words for the problem, not the team's internal terms (check against the customer language section).
- It is specific to this product. Swap in a competitor's name: if the sentence still works, it says nothing.
- UI text uses the same words as `GLOSSARY.md` for the same things.

## AI writing tells

If `humanizer` is available, run the text through it. Otherwise check for these and rewrite:

- "Not X, but Y" and "It's not just X, it's Y" contrasts.
- One-line closers that repeat the paragraph ("That's the real win.").
- Run-ups before the point ("Here's the thing", "Let's dive in").
- Ideas forced into threes.
- Em dashes used as the default connector.
- Stock words: seamless, robust, elevate, unlock, empower, leverage, delve, crucial, pivotal, game-changing, revolutionize, cutting-edge.
- Bold labels on every list item; title case on every heading; emojis as decoration.
- Chatbot residue: "I hope this helps", "Let me know if".

## Clarity

- Each page or message has one job and leads with it.
- Buttons say what happens ("Create invoice", not "Submit").
- Error messages say what happened and what to do.
- Reading level fits the audience; jargon is explained or removed.

## By profile

- `prototype`: claims and the worst AI tells.
- `product` and `critical`: everything above. For `critical`, regulated claims (health, finance, security certifications) get recorded sign-off.
