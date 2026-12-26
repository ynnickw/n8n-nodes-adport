# n8n-nodes-adport

The official [Adport](https://adport.dev) node for n8n reads advertising performance across the accounts you connect to one project. Use it for a daily spend digest or to send account metrics to a spreadsheet. It does not modify ads or budgets.

## Installation

On self-hosted n8n, open Settings → Community Nodes → Install and enter `n8n-nodes-adport`. See the [community node installation guide](https://docs.n8n.io/integrations/community-nodes/installation/).

## Credentials

1. Sign in to [Adport](https://app.adport.dev) and select the project and accounts you want to report on.
2. As a project owner or admin, open [Developer](https://app.adport.dev/dashboard/developer) and create a dedicated API key. Leave write access off. Only `tools:read` is needed.
3. Create an Adport API credential in n8n. Paste the key into API Key and save. The credential test reads the accessible account list.

The node sends requests to app.adport.dev. Reports can include account identifiers and names. Choose recipients and workflow execution retention accordingly.

## Example workflow

Connect **Schedule Trigger → Adport → If → Split Out → Google Sheets**.

1. Schedule one run each morning. Choose **Get Report** and **Yesterday** in Adport. Today and Last 7 Days are also available.
2. In If, test the Boolean expression `{{ $json.summary.complete && !$json.warnings.length }}`. Route the false branch to a private alert so partial totals never reach the sheet.
3. On the true branch, split out `summary.groups`. Keep the report dates and map each group's currency, metrics.spend, metrics.conversions and metrics.roas to separate columns. Never combine currencies. A null return means data is unavailable.

Each input produces one report containing account rows, grouped totals, warnings and the resolved date range. Reports are limited to 1,000 rows. For an authentication error, check the project, key permissions and enabled accounts.

## Development

Use Node 24. Run `npm ci`, `npm run lint` and `npm test`. Run `npm run dev` for local testing. Version 0.1.2 keeps the original node name, credential type and period values from 0.1.0.

[Source and issues](https://github.com/ynnickw/n8n-nodes-adport/issues) · [Support](https://adport.dev/support) · [Privacy](https://adport.dev/privacy)
