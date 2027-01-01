---
id: 151-toolkit-the-template-runs-page-tests-with-one-worker
type: code
size: S
state: inbox
blocked_by: []
touches: toolkit template/files/package.json.jinja
needs_pedro:
place: C-cloud
model:
done_when: the script page of the template has two workers and a second run for the tests with the tag @alone, and its README says why
claim:
---

# Toolkit: the template runs page tests with one worker

Found in HK-48. Playwright takes half of the cores, so one worker on a machine of GitHub with 2 cores, and each app from the template has that. The script `page` of hikite shows the way: `--workers=3 --grep-invert @alone` (HK-64: three are quicker than two there, four are slower; measure it), then `--workers=1 --grep @alone` for tests that read a movement or a very large picture. An app with no such test needs `--pass-with-no-tests` there. The config file stays as it is.
