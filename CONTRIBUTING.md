# Contributing to Better Bohol

Thanks for helping improve Better Bohol. Small, focused changes are welcome.

## Claiming an issue

1. Pick an open issue that is not assigned and has no linked pull request.
2. Comment on the issue saying you would like to take it, so two people do not work on the same fix.
3. If you stop working on it, leave a comment so someone else can pick it up.

## Setting up

You need Node.js 24 or newer.

```bash
npm ci
npm run dev
```

The site runs at http://localhost:5173. Most pages work without any accounts or keys. See the README for the optional environment variables.

## Making a change

- Keep each pull request to one issue or one small topic.
- Follow the style of the file you are editing.
- Do not commit secrets, tokens, or a real .env file.
- If you change public information (hotlines, fees, requirements), link to the official source in the pull request.

## Checks

Run these before opening a pull request:

```bash
npm run lint
npm test
npm run build
```

If a check fails for a reason unrelated to your change, say so in the pull request instead of hiding it.

## Opening a pull request

- Link the issue it closes, for example: Closes #123.
- Describe what changed and how you checked it.
- Screenshots help for visible changes, especially on a narrow screen.
