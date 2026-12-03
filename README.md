# kvak-frontend

Лендинг kvak.me: ссылка на бота [@kvakcyprusbot](https://t.me/kvakcyprusbot) и раздел «Пульс пруда» со статистикой.

Статика без сборки и зависимостей: `index.html`, `styles.css`, `app.js`, `config.js`.

## Откуда данные

- **Прод:** `stats/stats.json` лежит рядом со страницей. Его раз в 5 минут кладёт в бакет сайта сервер Kvak
  (`deploy/publish_stats.sh` в репозитории `kvak`). API наружу не открыт, CORS не нужен.
- **Локально:** `GET /public/stats` локального API (`make up` в `kvak`), те же данные.
- **Демо:** `?demo` в адресе берёт синтетику из `data/demo-stats.json`.

Статистика считается только по релевантным вакансиям, то есть по тому же фильтру Кипр/удалёнка, что у дайджеста.
«Новыми» считаются вакансии, появившиеся после первого (базового) скана компании.

## Запуск и деплой

Пуш в `main` выкладывает сайт сам (`.github/workflows/deploy.yml`): GitHub Actions заходит в AWS через OIDC под ролью
`kvak-github-site-deploy`. Роль может писать только файлы страницы, `stats/` ей недоступна. Нужные переменные
репозитория: `AWS_REGION`, `AWS_SITE_DEPLOY_ROLE_ARN`, `SITE_BUCKET`, `SITE_DISTRIBUTION_ID`
(значения: `terraform output` в `kvak/infra`).

Вручную:

```bash
python3 -m http.server 5173          # http://localhost:5173 и http://localhost:5173/?demo

cd ../kvak/infra && terraform output site_bucket site_distribution_id
SITE_BUCKET=... DISTRIBUTION_ID=... ./deploy.sh     # заливает страницу, stats/ не трогает
```
