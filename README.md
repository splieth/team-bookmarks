# team-bookmarks

> Because "it's somewhere in the chat history" is not documentation.

A searchable bookmarks page for your team. Open `index.html` in a browser and it works; you don't need a server.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshot-dark.png">
  <img alt="Bookmarks page with search, group, stage and tag filters" src="docs/screenshot-light.png">
</picture>

## Adding links

Links live in `bookmarks.js`, grouped the way they show up on the page. The file in this repo holds example links to get you started. Each entry needs a `url`, and the rest is optional:

```js
{
  "name": "Web App",
  "url": "https://app-dev.example.com/",
  "description": "Latest main build, deployed on every merge.",
  "stage": "dev",
  "tags": ["app"]
}
```

Give a link a `stage` if it belongs to a specific environment, or an array if it belongs to several. The page adds a stage filter once any link has one.

## Sharing a single file

Your team's real links probably shouldn't end up in a public repo, so keep them in a file of your own (same format as `bookmarks.js`) and build from that:

```bash
./build.js ~/team-links.js
```

This writes `dist/bookmarks.html` with everything inlined, ready to post in Slack or drop on a shared drive. The file is a snapshot, so rebuild it when the links change. Without an argument, `./build.js` uses `bookmarks.js`.

## Tests

```bash
npm install
npm test
```

## License

MIT
