# CodeSentinel AI

A GitHub App that reviews pull requests and posts feedback on the lines that changed. It flags potential bugs, security concerns, and style issues, then saves the findings for later review in a Next.js dashboard.

[Review example](#review-example) · [Architecture](#architecture) · [Local setup](#local-setup) · [Verification](#verification)

## Review example

Suppose a pull request changes `pricing.py` and `cart.py`. A reviewer might see this comment on an added line in `pricing.py`.

```python
average_price = total / len(items)
```

> **Logic · High**  
> If the cart is empty, this line divides by zero. Handle the empty cart before calculating the average. Add a test that covers an empty list.

This is an illustrative comment. The exact wording and severity depend on the model.

If the next commit changes only `cart.py`, CodeSentinel can skip the unchanged `pricing.py` diff. It stores a hash of each reviewed file diff in PostgreSQL, so a backend restart does not erase that record.

[View the duplicate review implementation](https://github.com/saaddev2004/codesentinel-ai/commit/965f8221db52fe38d8846b7b02be1b668f7e5ab9)

## Architecture

```mermaid
flowchart TD
    A["Pull request opened or updated"] --> B["FastAPI verifies the webhook and fetches file diffs"]
    B --> C{"File diff already reviewed?"}
    C -->|Yes| D["Skip this file"]
    C -->|No| E["Groq analyzes the diff"]
    E --> F["Inline GitHub feedback"]
    E --> G["PostgreSQL review history"]
    G --> H["Next.js dashboard"]
```

| Component | Tools | Responsibility |
| --- | --- | --- |
| [API](apps/api) | Python, FastAPI, Uvicorn, httpx | Receive pull request events and fetch the changed files. |
| GitHub integration | GitHub App, PyJWT | Verify webhook signatures and authenticate with short-lived installation tokens. |
| Review engine | Groq API | Return structured findings with a line number, category, severity, and message. |
| Storage | PostgreSQL, SQLAlchemy, asyncpg | Persist reviews, findings, and file diff hashes. |
| [Dashboard](apps/web) | Next.js, TypeScript, Tailwind CSS | Browse past reviews and inspect individual findings. |

If GitHub rejects an inline comment, the fallback identifies the file and line in the comment text. A maintainer should verify each finding before acting on it.

## Local setup

Use Python 3.11 or later, a Node.js version compatible with [the web app](apps/web/package.json), npm, PostgreSQL, a [Groq API key](https://console.groq.com/), and a GitHub App. A local tunnel such as ngrok lets GitHub deliver webhooks to the development server.

> **Code privacy**  
> The review service sends file diffs to Groq. Start with a test repository containing non-sensitive code. Keep your app's private key, API keys, and environment files out of Git.

### 1. Clone and install

```bash
git clone https://github.com/saaddev2004/codesentinel-ai.git
cd codesentinel-ai/apps/api
python -m venv .venv
```

Activate the environment for your shell.

| Shell | Command |
| --- | --- |
| Windows PowerShell | `.\.venv\Scripts\Activate.ps1` |
| Windows Command Prompt | `.venv\Scripts\activate.bat` |
| macOS or Linux | `source .venv/bin/activate` |

Install the API dependencies in the active environment.

```bash
python -m pip install fastapi uvicorn python-dotenv httpx pyjwt cryptography groq asyncpg sqlalchemy
```

### 2. Configure the GitHub App

Subscribe to **Pull request** events and grant the app access to read repository contents and write pull request comments. Install it on your test repository. Save the generated private key outside the repository.

Create `apps/api/.env` and replace the placeholders with your own values. Use the same webhook secret in the GitHub App settings.

```dotenv
GITHUB_WEBHOOK_SECRET=replace_with_webhook_secret
GITHUB_APP_ID=replace_with_app_id
GITHUB_CLIENT_ID=replace_with_client_id
GITHUB_PRIVATE_KEY_PATH=/absolute/path/to/github-app.pem
GROQ_API_KEY=replace_with_groq_key
DATABASE_URL=replace_with_postgresql_connection_string
```

### 3. Start the services

In the API terminal, run the following command from `apps/api`.

```bash
python -m uvicorn main:app --reload --port 8000
```

In a second terminal, start the tunnel.

```bash
ngrok http 8000
```

Set the GitHub App's webhook URL to the tunnel's HTTPS forwarding address followed by `/webhook/github`. Update the URL whenever the tunnel address changes.

In a third terminal, start the dashboard from the repository root.

```bash
cd apps/web
npm install
npm run dev
```

Open the address printed by Next.js, usually [localhost:3000](http://localhost:3000).

## Verification

Use a test pull request to check the integration end to end.

1. Open a pull request that changes two small source files. Check the GitHub App's recent deliveries for the `pull_request` event.
2. Inspect the dashboard for the new review. If the model reports a finding, check the pull request for the corresponding comment.
3. Push another commit that changes only one file. Inspect the API logs or review records to confirm that the unchanged diff did not trigger another model request.

## Roadmap

- Set a token budget for each pull request.
- Support repository-specific paths to exclude from review.
- Offer suggested changes that maintainers can apply directly on GitHub.

## License

[MIT](https://opensource.org/licenses/MIT) · Built by [Muhammad Saad](https://github.com/saaddev2004)
