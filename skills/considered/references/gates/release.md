# Release gate

Run before a release, launch or public demo. Combine with the engineering, UI and writing gates for the changes in this release.

## Accessibility

- Target WCAG 2.2 AA for `product` and above.
- Automated scan (axe or Lighthouse) on each key page shows no serious or critical issues.
- Every key flow completes with keyboard only, with visible focus and no traps.
- Screen reader check on the key flow: landmarks, headings, labels, live announcements for async changes.
- Works at 200% zoom and 320px width without loss of content.
- Colour is not the only way information is shown.

## Security

- Dependencies scanned for known vulnerabilities; criticals fixed or accepted in writing.
- Authentication: session handling, password or SSO flows, rate limiting on login and reset.
- Authorisation tested: a user cannot read or change another user's or tenant's data (try it).
- Secrets come from the environment or a secret manager; none in the repo or bundle.
- Security headers and CORS set deliberately.
- Personal data: collected only where needed, retention decided, deletion works.
- For `critical`: threat model reviewed against what shipped, and an external review where the domain needs one.

## Performance

- Key pages load acceptably on a mid-range phone over a slow 4G profile. Record the numbers (LCP, INP, CLS from Lighthouse or field data).
- No unbounded queries; lists paginate.
- Images sized and compressed; fonts subset or limited.
- Compare against budgets in `ARCHITECTURE.md` if they exist.

## Operability

- Errors are reported somewhere a person will see them.
- Logs have enough context to debug and no secrets or unnecessary personal data.
- There is a way to roll back or switch off the risky change.
- Backups exist and a restore has been tried (`critical`).
- Someone knows they are on call for the launch window, even if it is the founder.

## Product readiness

- Success signals from `PRODUCT.md` are measurable with the analytics in place.
- Legal basics: privacy policy and terms where users sign up or data is collected; cookie consent where required.
- Support route visible to users.

## By profile

- `prototype` (if shown publicly): no secrets exposed, no data leaks between users, basic accessibility, the demo flow works on the target device.
- `product`: everything above except items marked `critical`.
- `critical`: everything, with sign-off recorded per section.
