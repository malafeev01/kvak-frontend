# kvak-frontend

The kvak.me landing page: a link to the Telegram bot [@kvakcyprusbot](https://t.me/kvakcyprusbot) and the
"pond pulse", live statistics of the Cyprus IT job market.

A static site with no build step and no dependencies: `index.html`, `styles.css`, `app.js`, `i18n.js`, `config.js`.

## Languages

Russian for visitors whose browser language is `ru*`, English for everyone else. The RU/EN switch in the header
overrides it (stored in `localStorage`), and so does `?lang=ru` / `?lang=en`.

- Static text is Russian in `index.html`; elements with `data-i18n="key"` get the English text from `EN` in `i18n.js`.
- Text built in `app.js` comes from the `RU` / `EN_T` dictionaries in `i18n.js`.
- Stats categories (fields, levels, work modes, cities) are translated by their `key`; the JSON stays language-neutral.

When you add text: put it in the HTML in Russian with a `data-i18n` key and add the key to `EN`.

## Where the data comes from

- **Production:** `stats/stats.json` next to the page. The Kvak server uploads it to the site bucket every 5 minutes
  (`deploy/publish_stats.sh` in the `kvak` repository). The API is not exposed to the internet and no CORS is needed.
- **Local:** `GET /public/stats` of a local API (`make up` in `kvak`), the same data.
- **Demo:** `?demo` loads synthetic data from `data/demo-stats.json`.

The stats count only relevant jobs: the same Cyprus / remote-from-Cyprus filter the digest uses. A job counts as
"new" if it appeared after the first (baseline) scan of its company.

## Run and deploy

```bash
python3 -m http.server 5173          # http://localhost:5173 and http://localhost:5173/?demo
```

A push to `main` deploys the site (`.github/workflows/deploy.yml`): GitHub Actions signs in to AWS through OIDC
as the `kvak-github-site-deploy` role, which may write the page files only (never `stats/`). Repository variables:
`AWS_REGION`, `AWS_SITE_DEPLOY_ROLE_ARN`, `SITE_BUCKET`, `SITE_DISTRIBUTION_ID` (values from `terraform output`
in `kvak/infra`).

Manually:

```bash
cd ../kvak/infra && terraform output site_bucket site_distribution_id
SITE_BUCKET=... DISTRIBUTION_ID=... ./deploy.sh     # uploads the page, leaves stats/ alone
```

A new file must be added to the list in `deploy.sh` and to the role's policy in `kvak/infra/site.tf`.
