# My website

A personal website made of simple text files. You write in **Markdown** (plain
text with a few symbols for formatting) and a tool called **Eleventy** turns those
files into web pages.

## Where things live

```
my-website/
├── src/                      ← everything you edit is in here
│   ├── _data/site.json       ← your name, tagline, email, social links, menu
│   ├── index.njk             ← the home page (intro, focus cards, lists)
│   ├── resume.md             ← the resume page
│   ├── blog/                 ← one file per blog post
│   ├── projects/             ← one file per project
│   ├── images/               ← put pictures here
│   ├── css/style.css         ← colours, fonts and animations
│   └── js/site.js            ← typing effect and scroll animations
├── .github/workflows/        ← publishes the site to GitHub Pages (don't need to touch)
└── _site/                    ← the finished site Eleventy builds (don't edit, it's rebuilt)
```

## See the site on your Mac

Open Terminal and run:

```bash
cd ~/CLAUDE/my-website
```

```bash
npm start
```

Then open <http://localhost:8080> in your browser. Leave Terminal running: every
time you save a file, the page refreshes by itself. Press `Ctrl + C` in Terminal to stop.

## First things to change

1. Your email address and LinkedIn profile address are in `src/_data/site.json`
   ("email" and "linkedin"). Change them there (keep the quote marks) and the
   "Get in touch" buttons and the footer on every page update.
   Your name and tagline are in the same file.
2. Edit the "About" text and the three "Focus" cards in `src/index.njk`
   (they're plain sentences between `<p>` and `</p>` tags).
3. Replace the placeholder text in `src/resume.md`.

## Write a new blog post

1. In `src/blog/`, copy `2026-12-18-hello-world.md` and rename the copy, for
   example `2027-01-05-my-trip.md`. The file name becomes the web address.
2. Change the top section (between the `---` lines):

   ```
   ---
   title: My trip to the coast
   description: A short summary shown in the post list.
   date: 2027-01-05
   ---
   ```

3. Write your post underneath. It appears on the Blog page and the home page
   automatically, newest first.

Not ready to publish it? Add `draft: true` to the top section and it stays hidden.

## Add a finished certificate or job simulation

Open `src/_data/certifications.json`. Find the one you've finished and:

1. change `"done": false` to `"done": true`
2. put the date you finished in `"date"`, like `"2026-12-22"`
3. paste the certificate's link into `"url"`
4. for a Forage simulation, write one sentence in `"note"` about what you did

Only finished ones show on the Resume page: Forage simulations under
Experience, the rest under Certifications. Then publish as usual.

## Add a project

Copy a file in `src/projects/`, rename it, and change `title`, `summary` (the
one-liner in lists), `order` (1 shows first), and optionally `link` (a URL).

## Add a brand-new page

Create a file in `src/`, e.g. `src/now.md`:

```
---
layout: layouts/page.njk
title: What I'm doing now
---

Write anything here.
```

It will be at `/now/`. To put it in the top menu, add a line to `nav` in
`src/_data/site.json`:

```json
{ "label": "Now", "url": "/now/" }
```

## Markdown cheat sheet

| You type                     | You get                 |
| ---------------------------- | ----------------------- |
| `## Heading`                 | a section heading       |
| `**bold**` / `*italic*`      | **bold** / *italic*     |
| `[text](https://...)`        | a link                  |
| `- item`                     | a bullet point          |
| `![description](/images/photo.jpg)` | a picture from `src/images/` |
| `> quote`                    | an indented quote       |

## Change the look

Open `src/css/style.css`. The colours and fonts are at the top under `:root`;
`--accent` and `--accent-2` are the highlight colours used for links, labels
and small details. The site has one dark look for everyone. The shimmering
colours on your name and the EG logo are set under `.hero-name .grad` and
`.brand-mark`.

## Publish your changes

Your site is live at **https://ellisgauld0-coder.github.io/**
(source files: https://github.com/ellisgauld0-coder/ellisgauld0-coder.github.io).

After you've added or changed anything, open Terminal and run:

```bash
cd ~/CLAUDE/my-website
```

```bash
npm run deploy
```

To leave a note about what changed (handy later), add it in quotes:

```bash
npm run deploy -- "Added a post about my placement"
```

About a minute later the live site shows your changes. (If it looks
unchanged, refresh the page with Cmd + Shift + R.)

**Link preview and tab icon:** when someone shares your site, LinkedIn,
WhatsApp and others show `src/images/share-card.jpg` (your name over the
castle). The little icon in the browser tab is `src/images/favicon.svg`.

**Banner photos:** each part of the site has its own photo at the top:
Blog `banner-north-sea`, Projects `banner-stonehaven`, Resume
`banner-aberdeen` (`-2400` WebP/JPG for laptops, `-phone.webp` for phones,
with the original `-small.jpg` as a fallback). They're free
Unsplash photos; the photographers are credited in `src/css/style.css`
under "Banner photos", which is also where you swap them.

**Original pictures:** the full-size originals of the castle, the banners and
the tartan are kept in `src/images/originals/`. The site uses smaller, faster
laptop copies of the banners made from them (WebP with a JPG fallback). The
castle and the tartan are the original files, untouched.

**Missing pages:** anyone who visits an address that doesn't exist sees
the "Lost at sea" page, `src/404.njk`. GitHub Pages picks it up automatically.

**Swapping a picture?** Give the new file a new name (for example
`hero-dunnottar-2.jpg`) and update the name where it's used, rather than
overwriting the old file with the same name. Browsers keep saved copies of
pictures, so a file with the same name can keep showing the old picture for
visitors who've been to the site before.

How it works: `npm run deploy` builds the finished site, saves your source
files to the `main` branch on GitHub, and uploads the finished pages to the
`gh-pages` branch, which GitHub Pages serves. The script is `publish.sh`.

If GitHub ever asks you to sign in again, run `~/.local/bin/gh auth login --web`
and follow the steps (it gives you a code to type in at github.com/login/device).
