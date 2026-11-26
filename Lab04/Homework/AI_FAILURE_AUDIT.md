# AI Failure Audit

## Architecture analysis

Gallery state is derived from category and photoId URL parameters.
Dialog synchronization preserves unrelated query parameters and native modal focus behavior.
Swipe score is derived from history. Undo removes the most recent history item and persists the result.
The server validates transitions and uses a version guard to prevent stale overwrites.
Appeal fields use Context with synchronous shared validation.
The SLA uses the absolute server deadline and estimated server clock offset.
Visibility changes request a fresh server timestamp; timer ticks do not decrement a stored counter.
The server independently rejects submissions whose deadlines have elapsed.
Resource reloads preserve dossier data and the active form draft.

## Verified failures

No verified failures recorded yet. Replace this line only when actual evidence exists.

## Failure entry template

### Failure title
Task and original AI prompt:
Original incorrect code:
Observed error and reproduction steps:
Test output or DevTools evidence:
Root cause and architecture impact:
Engineering fix:
Retest result:
Actual fix commit:

## Defense questions

Why is photoId not duplicated in local state?
Why does resetting every query parameter lose the category filter?
Why does Undo change both the displayed card and the derived score?
How does the server handle two tabs submitting the same version?
Why can aborting a POST not guarantee that a database write was canceled?
Why does counting interval ticks drift after a tab is suspended?
Why must the server enforce the deadline even when the UI disables Submit?
