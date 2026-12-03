# Justice 48 email signature generator

A single page where Justice 48 staff and volunteers enter their name and, optionally, their
title/team, email and phone number, then copy a ready-made email signature into Gmail, Outlook or
Apple Mail.

Open `site/index.html` in a browser. Nothing needs installing to use it.

## How it fits together

- `site/index.html` is the generator: self-contained HTML, CSS and JS. Fixed J48 details
  (website, social links, colours, image location) live in the `CONFIG` block at the top of the script.
- `site/assets/` holds the logo and icon PNGs that signatures link to. Email apps load these images
  from the web each time an email is opened, so they are served from a version-pinned jsDelivr URL:
  `https://cdn.jsdelivr.net/gh/justice48org/email-signature@<tag>/site/assets/`.
- `scripts/build-assets.mjs` produces those PNGs from `src/logo-square.jpg` and version-pinned
  icon packages. PNG is used because Gmail and Outlook do not display SVG.

## Hosted page and SharePoint

The generator is served by GitHub Pages at https://justice48org.github.io/email-signature/site/.

To embed it on a SharePoint page, a site owner first adds `justice48org.github.io` under
**Site settings → HTML Field Security**. Then add an **Embed** web part with:

```html
<iframe src="https://justice48org.github.io/email-signature/site/"
        allow="clipboard-write" width="100%" height="900" style="border:0"></iframe>
```

`allow="clipboard-write"` is what lets **Copy signature** work inside the frame. If copying is
blocked anyway, the page offers a link to open itself in a new tab.

## Changing the images

```sh
pnpm install
pnpm run build:assets
```

Then commit, tag a new release (e.g. `v1.1.0`), push the tag, and update `CONFIG.assetBase` to the
new tag. Never move or delete an existing tag: signatures already in people's inboxes point at it.

## Credits

- Social icons: [Font Awesome Free](https://fontawesome.com) 7.3.1, icons licensed
  [CC BY 4.0](https://fontawesome.com/license/free).
- Contact icons: [Lucide](https://lucide.dev) 1.59.0, [ISC License](https://lucide.dev/license).
- Brand names and logos of X, Instagram, LinkedIn and TikTok belong to their owners.
