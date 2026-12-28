# 1. One repo for the tools, six apps in their own repos

28 December 2026. One agent researched it, a second one attacked it. Both texts are in the vault, `system/restructure/reports/tool-os/repo/`.

- **One repo** holds the converters, the editors and the home that becomes hikiteOS. They share one contract, one look and one check.
- **Each tool is built by itself.** In one shared build a third tool changed the files of the first two. `tests/foundation.test.mjs` proves that it no longer happens.
- **The six create apps stay in their own repos.** They run on their own already, and people have saved work there. They join by address, and later by passing files.
- **No npm workspaces:** one lock file for all would let one engine change another.
- **What uses Ghostscript or MuPDF (AGPL) goes in its own repo,** because this one is MIT.
- **Every change tests everything** for now. Testing only the changed tool needs a change in the toolkit first.

**Against it:** a change in how files pass between tools can need up to seven pull requests.
**What would change it:** that form changes more than twice in three months. Then the apps move in, one by one, with their history, and keep their addresses.
