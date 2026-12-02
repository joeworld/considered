# Problem

Make sure the product solves a specific problem for a specific group of people, and that the user knows how they will tell whether it worked. Most weak products fail here, long before the code.

## Gaps that matter

- **No named audience.** "Small businesses" or "developers" is a market, not an audience. Without a narrower group, every later choice (features, design density, tone, pricing) defaults to generic.
- **A solution described as the problem.** "People need an AI dashboard" names a solution. Ask what they do today, what it costs them, and when it hurts.
- **No current alternative.** Every audience solves the problem somehow today: a spreadsheet, a competitor, a person, putting up with it. That alternative is what the product must beat, and it is the start of positioning.
- **No way to know it worked.** One or two observable signals (a task done in half the time, a week-two return rate, ten paying users) keep scope honest.
- **Untested beliefs treated as facts.** Separate what the user knows from talking to people from what they assume.

## Questions

Ask only what the repo and conversation have not answered, one at a time:

1. Who exactly has this problem? Describe one real person or role.
2. What do they do about it today, and what is bad about that?
3. Why will they switch? Why now?
4. What would you see in the first month that tells you it works?
5. Which of these do you know from evidence, and which are guesses?

Push back on vague answers once, with a sharper example. If the user does not know, record it as an `assumption` with how to check it, and move on.

## Resources

- `mattpocock/grill-me` (user-invoked) or `mattpocock/grilling` (model-invoked) to stress-test the idea in a structured interview.
- `marketingskills/customer-research` when there are interviews, reviews, support tickets or forum threads to mine, or the user needs a plan to talk to people.
- `marketingskills/competitor-profiling` when the current alternatives are other products.
- `mattpocock/research` for facts that need primary sources (regulations, market data, API limits).

For a `spike`, skip the resources: one sentence of problem and one of audience is enough.

## Record

In `PRODUCT.md` (create it now from `assets/templates/PRODUCT.md`): audience, problem, current alternatives, success signals, each with a label. Seed the "Audience" and "Competitors" parts of `.agents/product-marketing.md` only if positioning work is planned soon; otherwise note it in the state file's next actions.

## Done when

- `spike`: one line each for problem and audience in the state file.
- `prototype`: audience, problem and one success signal recorded; assumptions labelled.
- `product` and `critical`: the above, plus current alternatives, at least one piece of evidence from real users or a plan to get it, and the user has confirmed the audience.
