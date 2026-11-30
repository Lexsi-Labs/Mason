<h1 align="center">Mason</h1>

<p align="center"><strong>The coding harness that makes open models ship, with every step on the record.</strong></p>

<p align="center">
  Mason turns small and mid-sized open models into a coding agent that gets real work done. It adapts to each model, keeps long tasks on track, and checks the work before it calls it done. It runs in your terminal, in VS Code, or from your own code, and every model call through your Mason server is on the record in the Lexsi dashboard, with its tokens, latency and cost.
</p>

<p align="center">
  <a href="https://documentation.lexsi.ai/mason/get-started/quickstart"><strong>Quickstart</strong></a> ·
  <a href="https://documentation.lexsi.ai/mason/overview">Docs</a> ·
  <a href="https://documentation.lexsi.ai/mason/tui/overview">Terminal</a> ·
  <a href="https://documentation.lexsi.ai/mason/vscode/overview">VS Code</a> ·
  <a href="https://documentation.lexsi.ai/mason/sdk/overview">SDK</a> ·
  <a href="mailto:hello@lexsi.ai">Support</a>
</p>

**This repository holds Mason's install guide, release notes and security policy.**

## Why Mason

- **A harness built for open models.** Most coding agents are built for the biggest frontier models. Mason is built to get real engineering work out of small and mid-sized open models, and it runs frontier APIs too.
- **It adapts to the model you run.** Mason fits its context, reply length and limits to each model, and repairs broken tool calls and stalls as they happen.
- **Long tasks without losing the thread.** Mason keeps a working record of the goal, the files, the decisions and the open questions outside the model, and folds older turns into a checkpoint as a session grows, so the model works from a small context instead of re-reading everything. It can also carry lessons from earlier sessions into new ones.
- **Done means checked.** When the model says it is done, the server checks the work, and a task it can't confirm is reported as unverified, not as a success.
- **Every step on the record.** Every model call through your Mason server, with its tokens and latency, sits in the Lexsi dashboard beside your sessions, and usage and cost by user, model and provider. Sessions can be searched, resumed, forked and exported.
- **You stay in control.** Choose what Mason may do without asking, from approving every edit and command to letting it run, and `/undo` takes back its file edits.
- **One sign-in, three ways in.** One Lexsi SDK access token for the terminal, VS Code, and the Python and TypeScript SDK. Run on a Lexsi-hosted model or one your organization hosts.

## Quickstart

1. **Start your Mason server and install `mason-tui`.** In your Lexsi dashboard, open the Mason page, start the server if it says Stopped, and copy the install command:
   ```bash
   curl --proto '=https' -fsSL https://<your Mason server>/install.sh | sh
   ```
2. **Sign in.** Get a Lexsi SDK access token from your profile menu in the dashboard, then open Mason and choose **Login via SDK**:
   ```bash
   mason-tui
   ```
3. **Start in your project.**
   ```bash
   cd path/to/your/project
   mason-tui
   ```
4. **Run your first prompt.**
   ```text
   What is the structure of this repo, and how do I run its tests?
   ```
   Mason shows each step as it works and every edit as a diff. By default it edits files and runs most commands, including installs, without asking, and asks once before it pushes; `/permissions` → `gated` makes it ask before every edit.

Need the full walkthrough? [Quickstart guide](https://documentation.lexsi.ai/mason/get-started/quickstart).

### VS Code and the SDK

- **VS Code:** install **Lexsi Mason** from the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=LexsiLabs.lexsi-mason), or run `code --install-extension LexsiLabs.lexsi-mason`. For VSCodium or an offline machine, the VSIX and its `.sha256` are on the [latest release](https://github.com/Lexsi-Labs/Mason/releases/latest). [Install and sign in](https://documentation.lexsi.ai/mason/vscode/install-and-sign-in)
- **Python SDK:** `pip install lexsi-mason`, imported as `mason_sdk`. [Install the Mason SDK](https://documentation.lexsi.ai/mason/sdk/installation)
- **TypeScript SDK:** `npm install @lexsi/lexsi-mason`.

## Explore the docs

### Install

One command from your Lexsi dashboard puts `mason-tui` on your machine, usually without admin rights. Learn more: [Install](https://documentation.lexsi.ai/mason/get-started/install)

### Security

See what Mason keeps on your machine and what it sends, and how to report a problem privately. Learn more: [Security](https://documentation.lexsi.ai/mason/guides/security) and [SECURITY.md](SECURITY.md)

### Release notes

See what changed in each release. Learn more: [CHANGELOG.md](CHANGELOG.md)

## Choose your next step

| Goal | Best next link |
| --- | --- |
| Get started | [Quickstart](https://documentation.lexsi.ai/mason/get-started/quickstart) |
| Install `mason-tui` | [Install](https://documentation.lexsi.ai/mason/get-started/install) |
| Sign in | [Authenticate](https://documentation.lexsi.ai/mason/get-started/authenticate) |
| Use Mason in VS Code | [Install and sign in](https://documentation.lexsi.ai/mason/vscode/install-and-sign-in) |
| See what changed | [CHANGELOG.md](CHANGELOG.md) |
| Report a security problem | [SECURITY.md](SECURITY.md) |

## Licence

Lexsi Labs Software License (LSAL) v2.0 (Mason). See [LICENSE](LICENSE.md). Mason is proprietary: use requires a Lexsi account and is subject to the Lexsi Terms of Service. You own the code Mason writes for you.

## Support

Email hello@lexsi.ai.
