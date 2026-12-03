# Spell Compendium

A D&D 5e spell compendium: searchable, filterable, and easy to extend with your own homebrew books. Built with Vite, React and TypeScript. There is no backend; all spell data lives in JSON files in this repo.

It ships with two books:

- **SRD 5.1**: the 319 spells of the 2014 rules
- **Homebrew Example**: three made-up spells showing the file format

You can add more books yourself, either in the browser or as files in the project.

## Getting started

```sh
npm install
npm run dev      # start the dev server
npm test         # run the unit tests
npm run build    # type-check and build for production into dist/
```

## Features

- Fuzzy search over spell names and descriptions (Fuse.js)
- Level tabs (All, Cantrip, 1st to 9th) above a table of spells, each showing how many spells match
- Filters for source book, school, class (including "No class listed" for spells no class list includes), components, concentration and ritual. Different categories combine with AND; multiple picks inside one category combine with OR.
- Sort by name or level
- Spell detail view with every field
- Light, dark or automatic theme (View menu), in a gold colour palette
- Favorites, saved in your browser's localStorage, with a "favorites only" filter
- Filters, search, sort and the open spell are kept in the URL, so any view can be bookmarked or shared

## Adding spells in the app

Click **+ Add spell** above the list and fill in the form. The spell is saved to a personal book called "My Spells", stored in your browser only. Open one of your spells to find **Edit spell** and **Delete spell**.

To back your spells up or share them, use the ↓ button next to `my-spells.json` in the **Your books** panel. That downloads a book file that anyone can load with **Load book file…**.

## Adding your own books in the browser

You don't need to clone the project to use your own spells. In the **Your books** panel at the bottom of the filters:

1. Click **Example file** to download a small book you can edit, or write your own JSON file in the format described below.
2. Click **Load book file…** and pick one or more `.json` files.

The spells appear straight away, with the book in the Source filter. Uploaded books are saved in that browser's local storage only: they are never sent to a server, other visitors can't see them, and they don't follow you to another device or browser. Adding a file with the same name replaces the earlier copy; the ✕ button removes a book.

A file is rejected if it reuses a spell id that already exists or contains no valid spells. Individual invalid spells are skipped and the first problem is shown.

## Adding a homebrew book to the project

1. Create a new JSON file in `src/data/books/`, for example `src/data/books/my-homebrew-vol1.json`.
2. Put an array of spells in it (format below).
3. That's it. Every `*.json` file in that folder is loaded automatically, and the book's `source` name shows up in the Source filter. Restart `npm run dev` if the new file isn't picked up.

[`src/data/books/homebrew-example.json`](src/data/books/homebrew-example.json) is a working example you can copy.

### Spell format

```json
[
  {
    "id": "hb-ember-moth",
    "name": "Ember Moth",
    "level": 0,
    "school": "Conjuration",
    "components": { "v": true, "s": false, "m": null },
    "castingTime": "1 action",
    "range": "30 feet",
    "duration": "1 minute",
    "concentration": false,
    "ritual": false,
    "classes": ["Druid", "Wizard"],
    "source": "My Homebrew Vol. 1",
    "description": "Markdown is allowed: **bold**, *italic*, bullet lists and tables.",
    "higherLevels": "Optional."
  }
]
```

| Field | Notes |
| --- | --- |
| `id` | Lowercase slug (letters, digits, hyphens). Must be unique across **all** books, so give homebrew a prefix such as `hb-`. |
| `level` | `0` for a cantrip, otherwise `1` to `9`. |
| `school` | One of Abjuration, Conjuration, Divination, Enchantment, Evocation, Illusion, Necromancy, Transmutation. |
| `components.m` | The material component as text, or `null` if the spell has none. |
| `classes` | Any class names. New names appear in the Class filter automatically. |
| `source` | The book name shown in the app. Use the same value for every spell in the book. |
| `description` | Separate paragraphs with a blank line (`\n\n` in JSON). |
| `higherLevels` | Optional. |
| `tags` | Optional list of extra labels, shown next to the school and included in search, e.g. `["fire"]`. |

The full type is in [`src/types/spell.ts`](src/types/spell.ts).

### Keeping a book private

Git only tracks the two bundled books. Any other file you put in `src/data/books/` is ignored by git, so it works on your machine but is never pushed or deployed. To publish a book you have the right to share, add a line for it to `.gitignore` in the same style as the two existing exceptions.

### Books that add new classes

Two optional extras keep the class filter tidy when a book brings its own classes.

**Give existing spells to the new classes.** Instead of a plain array, a book file can be an object. `classLists` maps a class name to the ids of spells from *any* book, so a new class can cast SRD spells without editing `srd.json`:

```json
{
  "spells": [ { "id": "hb-ember-moth", "...": "..." } ],
  "classLists": {
    "Witch": ["fireball", "hb-ember-moth"]
  }
}
```

**Put the new classes in their own group.** The class filter shows one collapsible section per book. Add an entry to [`src/data/class-groups.json`](src/data/class-groups.json):

```json
{ "name": "My Homebrew Vol. 1", "classes": ["Alchemist", "Psion"] }
```

Classes that no group lists still show up, under "Other". Groups for private books can go in `src/data/class-groups.local.json` instead (same format), which git ignores.

### What happens when an entry is wrong

- **An invalid spell** (missing field, unknown school, level out of range, …) is skipped, and a warning explaining what is wrong is logged to the browser console. The rest of the book still loads.
- **A `classLists` entry pointing at an unknown spell id** is logged and ignored.
- **A duplicate `id`** stops the app from loading and shows an error naming the id and both files, because two spells sharing an id would break favorites and shared links.

## Deploying to GitHub Pages

Every push to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which tests, builds and publishes the site. One-time setup: in the repository's **Settings → Pages**, set **Source** to **GitHub Actions**.

## Refreshing the SRD data

```sh
npm run fetch-srd
```

[`scripts/fetch-srd.ts`](scripts/fetch-srd.ts) downloads the 2014 SRD spells from [dnd5eapi.co](https://www.dnd5eapi.co/) (`/api/2014/spells`), converts them to the format above and overwrites `src/data/books/srd.json`. Don't edit that file by hand; changes are lost on the next fetch.

## Project layout

```
scripts/fetch-srd.ts        SRD download + conversion
src/types/spell.ts          Spell type
src/data/books/*.json       one file per book
src/data/class-groups.json  which classes belong to which book (class filter sections)
src/data/index.ts           data access: getAllSpells()
src/data/mergeBooks.ts      merge + validate books
src/data/userBooks.ts       books uploaded in the browser (localStorage)
src/lib/filterSpells.ts     pure filter + sort logic (unit tested)
src/lib/groupClasses.ts     arranges classes into per-book groups
src/lib/searchSpells.ts     Fuse.js search
src/lib/urlState.ts         filters <-> URL query string
src/hooks/                  useSpells, useFavorites, useUrlState
src/components/             UI components
```

The UI only reads data through `getAllSpells()` and `getClassGroups()` in [`src/data/index.ts`](src/data/index.ts). Both already return promises, so the module can be replaced by a remote source (for example Supabase) without changing the components.

## License and attribution

This work includes material taken from the System Reference Document 5.1 ("SRD 5.1") by Wizards of the Coast LLC and available at https://dnd.wizards.com/resources/systems-reference-document. The SRD 5.1 is licensed under the Creative Commons Attribution 4.0 International License available at https://creativecommons.org/licenses/by/4.0/legalcode.

Only the SRD spells are covered by that license. Don't publish spell text from books you don't have the right to share.

This is unofficial fan content, not affiliated with or endorsed by Wizards of the Coast.
