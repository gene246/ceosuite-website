# CMS visual editing plan

## Purpose
Use the rendered page for text editing, organise country settings, and review drafts in a separate device-preview tab.

## Existing system
The Express CMS stores drafts through Git or disk. pageFields and fieldsIn map text to stable content keys. Private previews are authenticated and generated from snapshots. Saving drafts and requesting review remain separate operations.

## Constraints
Preserve roles, sanitisation, confirmation dialogs, and existing routes. Never publish verification content. Layout remains template-controlled. Use CI for full suites.

## Milestones
- Verified live save and restoration through both dialogs. Original draft restored, no publication.
- Add private preview text bindings and rendered-page editing backed by existing fields.
- Add separate laptop/tablet/mobile review tab, country-first language selection, and neutral login styling.
- Add regression checks, check syntax locally, then use CI for full validation.

## Decisions and risks
Private previews expose only existing writable text bindings. Browser title and hidden text stay in the structured fields panel. Office creation and media retain validated forms. Session previews expire after ten minutes and review may need regeneration. Concurrent saves retain server version checks.

## Progress
Implementation completed locally. Syntax checks passed. CI and live redesign verification pending.
