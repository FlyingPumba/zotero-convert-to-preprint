## Zotero Convert to Preprint

Press `p` while one or more Zotero library items are selected to convert their item type to `preprint`. The add-on attaches a `keydown` listener to the main items tree and issues the same type change Zotero performs when choosing `Preprint` in the item-type dropdown.

### Installation

1. Zip the repository contents into an `.xpi` archive (or re-use Zotero's `Tools → Developer → Run JavaScript` to load unpacked during development).
2. Install via `Tools → Add-ons → Install Add-on From File…`.
3. Restart Zotero if prompted.

### Assumptions

- Zotero exposes the `preprint` item type (available since Zotero 6+).
- The focus is on the items tree when pressing `p`; other contexts (note editors, search boxes) are intentionally ignored to avoid accidental conversions.

