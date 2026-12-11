# Logseq Snippets

Expand short triggers into reusable text or several Logseq blocks. Add the current date, paste clipboard text, or place the cursor where you want to start typing.

## Create your first snippet

1. Open **Plugins → Marketplace** in Logseq, search for **Logseq Snippets**, and install it. The plugin supports file-based graphs.
2. Click the scissors icon in the toolbar or run **Snippets: Manage snippets** from the command palette.
3. Click **New**. Enter `agenda` as the **Trigger** and paste this into **Replacement**.

   ```text
   **Notes**{{block}}{cursor}{{block}}**Meetings**
   ```

4. Check the block preview. Complete snippets save automatically. Close the manager.
5. In an empty block, type `agenda` and press **Enter**. You’ll get three sibling blocks with the cursor in the empty one between **Notes** and **Meetings**.

## Build a replacement

Click a variable button in the editor or type the marker directly.

| Marker | Result |
| --- | --- |
| `{{block}}` | Start a sibling block. Two consecutive markers leave an empty block between them. |
| `{cursor}` | Place the cursor here after expansion. The first marker wins. |
| `{date}` | Local date, such as `2026-12-11` |
| `{time}` | Local time, such as `14:30` |
| `{datetime}` | Local date and time, such as `2026-12-11 14:30` |
| `{clipboard}` | Current clipboard text. Allow clipboard access if prompted. |

Use **Enter** in the replacement editor for a line break within the same block. Use **+ Block** for a separate bullet.

## Control expansion

By default, type a trigger followed by **Space**, **Enter**, a comma, a period, or a semicolon. Space and punctuation stay in the text. Press **Backspace** immediately after a single-block expansion to restore the trigger.

Open **Settings** in the manager to change the keys, enable **Tab**, or set a prefix such as `;` so only `;agenda` expands. Enter can expand in place, create an extra block after expansion, or skip expansion. Creating an extra block overrides `{cursor}`.

Enable **Case Sensitive** for exact matches. With it off, **Match Capitalisation** lets `gm`, `Gm`, and `GM` produce “good morning”, “Good morning”, and “GOOD MORNING”.

If a trigger doesn’t expand, type it as a separate word outside code, URLs, page references, block references, and macros. Check the configured prefix and expansion keys. Pasting a trigger won’t expand it.

## Manage and back up snippets

Search by trigger or replacement. Select a snippet to edit it. Resolve **Duplicate** warnings by giving each snippet a unique trigger. After deleting a snippet, click **Undo** to restore it.

**Export** saves a text file. **Import** lets you append snippets or replace the entire list. Export a backup before replacing. The file and **Snippets (Raw Text)** setting use one entry per line, with `;;` between trigger and replacement and `\n` for line breaks.

```text
gm ;; good morning
reply ;; Thanks for your message.\n\n{cursor}\n\nBest regards
log ;; {datetime}{{block}}{clipboard}
```

## Install manually or build

Download [logseq-snippets.zip](https://github.com/martinmoeller/logseq-snippets/releases/latest/download/logseq-snippets.zip), extract it, enable Developer Mode in Logseq, and choose **Load unpacked plugin**. Select the folder containing `package.json`.

To build from source, use Node.js 24 and run `npm ci`, `npm test`, then `npm run build` in the repository root.

[Changelog](./CHANGELOG.md) · [Report an issue](https://github.com/martinmoeller/logseq-snippets/issues) · [MIT license](./LICENSE)
