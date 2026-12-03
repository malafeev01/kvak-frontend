// Language: ?lang=ru|en, then the visitor's choice (the RU/EN switch), then the browser language.
// Russian for "ru*", English for everything else. Static Russian text lives in index.html; for English the
// elements marked data-i18n get EN[key]. Strings built in app.js come from T[lang].

const stored = (() => { try { return localStorage.getItem("kvak-lang"); } catch { return null; } })();
const param = new URLSearchParams(location.search).get("lang");
const browser = (navigator.languages && navigator.languages[0]) || navigator.language || "en";
export const lang = ["ru", "en"].includes(param) ? param : ["ru", "en"].includes(stored) ? stored
  : browser.toLowerCase().startsWith("ru") ? "ru" : "en";
export const locale = lang === "ru" ? "ru-RU" : "en-GB";

export function setLang(next) {
  try { localStorage.setItem("kvak-lang", next); } catch { /* private mode: the URL parameter still works */ }
  const url = new URL(location.href);
  url.searchParams.delete("lang");
  location.replace(url);
}

const ruPlural = (n, one, few, many) => {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
};
const enPlural = (n, one, many) => (n === 1 ? one : many);

/* ---------- static text of index.html, English ---------- */
const EN = {
  "meta.title": "Kvak: new IT jobs in Cyprus, in Telegram",
  "meta.description": "Kvak the frog checks the career pages of Cyprus IT companies every 30 minutes and croaks in Telegram when a new job appears.",
  "nav.how": "How it works",
  "nav.pulse": "Market pulse",
  "nav.bot": "Open the bot",
  "hero.status": "The frog is on duty",
  "hero.title": 'New IT jobs in Cyprus.<br><span class="accent">Ribbit, and you know.</span>',
  "hero.lead": 'Kvak checks the career pages of <b class="js-companies">dozens of</b> companies every 30 minutes and sends you only fresh jobs in Cyprus and remote ones open to Cyprus. No job boards, no spam, no "this position is no longer available".',
  "hero.cta": "Open the bot in Telegram",
  "hero.handle": 'or find <b class="js-bot-handle">@bot</b>',
  "hero.fact1": "<b>/start</b> — the digest comes by itself",
  "notif.now": "now",
  "hero.fact2": "<b>/search python limassol</b> — the bot finds it",
  "hero.fact3": "<b>/companies</b> — which companies we watch",
  "hero.fact4": "<b>/feedback</b> — report a problem or suggest a company",
  "how.title": "How it works",
  "how.s1.title": "The frog hops from pad to pad",
  "how.s1.text": 'Every <b class="js-interval">30</b> minutes Kvak reads jobs straight from the companies\' applicant tracking systems: Greenhouse, Lever, Ashby, Workable and seven more, plus their own career sites.',
  "how.s2.title": "Filters out the noise",
  "how.s2.text": 'Only jobs in Cyprus and remote roles you can take from here stay. "Remote, USA only" does not get through.',
  "how.s3.title": "Croaks in Telegram",
  "how.s3.text": "After every check you get a digest of new jobs with links. And you can search any time: <b>/search devops</b>.",
  "pulse.title": "Pond pulse",
  "pulse.loading": "Loading fresh data…",
  "pulse.error": "🐸 The frog could not reach the stats. The bot works as usual.",
  "pulse.retry": "Try again",
  "kpi.open": "Open jobs",
  "kpi.new7": "New in 7 days",
  "kpi.lifetime": "A job lives",
  "kpi.remote": "Remote",
  "daily.title": "30 days: in and out",
  "legend.new": "New",
  "legend.closed": "Closed",
  "table.show": "Show as a table",
  "heat.title": "When it croaks most",
  "heat.rare": "less",
  "heat.often": "more",
  "life.title": "How long a job stays open",
  "roles.title": "Who is hired",
  "roles.sub": "Open jobs by field",
  "tech.title": "Tech that gets mentioned",
  "tech.sub": "Share of open jobs that mention the technology",
  "seniority.title": "Level",
  "modes.title": "Work mode",
  "cities.title": "Where",
  "companies.title": "Who is hiring",
  "companies.sub": "Click a column header to sort",
  "latest.title": "Fresh catch",
  "latest.sub": "The latest new jobs",
  "footer.privacy": "Privacy",
  "final.title": "Stop refreshing LinkedIn.",
  "final.text": "Let the frog watch the pond while you get on with your day.",
  "final.cta": "🐸 Subscribe in Telegram",
};

export function applyStatic() {
  document.documentElement.lang = lang;
  if (lang === "ru") return;
  for (const node of document.querySelectorAll("[data-i18n]")) {
    const text = EN[node.dataset.i18n];
    if (text != null) node.innerHTML = text;
  }
  document.title = EN["meta.title"];
  document.querySelector('meta[name="description"]')?.setAttribute("content", EN["meta.description"]);
}

/* ---------- strings built in app.js ---------- */
const RU = {
  vacancies: (n) => ruPlural(n, "вакансия", "вакансии", "вакансий"),
  // a fraction takes the genitive singular: "6,4 дня"
  days: (n) => (Number.isInteger(n) ? ruPlural(n, "день", "дня", "дней") : "дня"),
  companiesOf: (n) => ruPlural(n, "компании", "компаний", "компаний"),
  justNow: "только что",
  minutesAgo: (m) => `${m} ${ruPlural(m, "минуту", "минуты", "минут")} назад`,
  hoursAgo: (h) => `${h} ${ruPlural(h, "час", "часа", "часов")} назад`,
  daysAgo: (d) => `${d} ${ruPlural(d, "день", "дня", "дней")} назад`,
  croaks: ["Ква!", "Ква-ква!", "Новая вакансия!", "Ribbit!", "Подпишись 🐸", "Квааа!"],
  dailyAria: "Новые и закрытые вакансии по дням за 30 дней",
  today: "сегодня",
  ttNew: "Новые", ttClosed: "Закрытые", tableDay: "День",
  dailySub: (n, c) => `Пришло <b>${n}</b>, закрылось <b>${c}</b> — `,
  pondGrows: (n) => `пруд растёт на ${n}`,
  pondShrinks: (n) => `пруд мелеет на ${n}`,
  wd: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
  wdLong: ["по понедельникам", "по вторникам", "по средам", "по четвергам", "по пятницам", "по субботам", "по воскресеньям"],
  heatCell: (v, days) => `<b>${v}</b>&nbsp;${RU.vacancies(v)} за ${days} дней`,
  heatEmpty: "Пока мало данных: лягушка ещё присматривается",
  heatSub: (day, from, to, weekend) => `Чаще всего <b>${day}</b>, с <b>${from}:00 до ${to}:00</b> по Кипру. На выходные приходится ${weekend}%`,
  lifeEmpty: "Нужно больше закрытых вакансий, чтобы посчитать. Загляни через пару недель 🐸",
  lifeAria: "Распределение срока жизни вакансий",
  buckets: ["< 3 дней", "3–7", "7–14", "14–30", "30–60", "60+"],
  bucketTip: (i, label) => `Открыта ${label}${i ? " дней" : ""}`,
  lifeSub: (n, small) => `По ${n} закрытым вакансиям за последние 4 месяца` + (small ? " — пока мало, цифры будут уточняться" : ""),
  lifeInsight: (med, unit, share) => `Половина вакансий закрывается за <b>${med} ${unit}</b>, ` +
    `каждая ${share >= 20 ? `<b>${Math.round(100 / Math.max(share, 1))}-я</b>` : "заметная часть"} — за первую неделю. ` +
    "Откликаться лучше в первые дни, и бот как раз про это.",
  empty: "Пока пусто",
  techTip: (n, share) => `в <b>${n}</b>&nbsp;${RU.vacancies(n)} (${share}%)`,
  inBot: "В боте",
  cols: ["Компания", "Открыто", "+ за неделю", "+ за месяц"],
  modes: { remote: "удалённо", hybrid: "гибрид", onsite: "офис", unknown: "" },
  latestEmpty: "Новых вакансий пока не было: первая проверка компании считается базовой",
  heroStatus: (ago, n) => `Последний обход ${ago} · ${n} ${RU.vacancies(n)} в пруду`,
  notifTitle: (n) => `Новые вакансии: ${n}`,
  kpiOpenNote: (hiring, total) => `в ${hiring} из ${total} ${RU.companiesOf(total)}`,
  kpiNewToday: (n) => `сегодня уже +${n}`,
  kpiPerDay: (n) => `≈ ${n} в день`,
  kpiLifeNote: (p) => `медиана; ${p}% закрываются за неделю`,
  kpiLifeWait: "считаем, нужно больше истории",
  kpiRemoteNote: "открытых вакансий без офиса",
  rolesOther: (n, share) => `Ещё ${n} ${ruPlural(n, "вакансия", "вакансии", "вакансий")} (${share}%) ` +
    `${ruPlural(n, "не относится", "не относятся", "не относятся")} ни к одному из направлений`,
  demo: "ДЕМО-ДАННЫЕ",
  pulseSub: (time) => `Только вакансии, которые проходят фильтр бота: Кипр и доступная удалёнка. Обновлено в ${time} по Кипру`,
  lastScan: (ago) => `последний обход: ${ago}`,
  statsDown: 'Статистика временно недоступна. <a href="?demo#pulse">Посмотреть на демо-данных</a>',
  labels: {
    roles: {
      qa: "QA и тестирование", devops: "DevOps / SRE", security: "Безопасность", data: "Data / ML", mobile: "Mobile",
      gamedev: "Gamedev", frontend: "Frontend", fullstack: "Fullstack", embedded: "Embedded и системы", backend: "Backend",
      design: "Дизайн", product: "Продукт и проекты", analyst: "Аналитика", marketing: "Маркетинг и контент",
      presales: "Внедрение и пресейл", sales: "Продажи и BD", support: "Поддержка", hr: "HR и рекрутинг",
      finance: "Финансы, риски, legal", operations: "Операции", office: "Офис и администрирование",
      leadership: "Руководство", dev: "Разработка без стека", other: "Другое",
    },
    seniority: { intern: "Стажировка", junior: "Junior", middle: "Middle", senior: "Senior", lead: "Lead и выше", unspecified: "Не указан" },
    modes: { remote: "Удалённо", hybrid: "Гибрид", onsite: "Офис", unknown: "Не указано" },
    cities: { limassol: "Лимасол", nicosia: "Никосия", larnaca: "Ларнака", paphos: "Пафос", cyprus: "Кипр, город не указан", remote: "Удалённо" },
  },
};

const EN_T = {
  vacancies: (n) => enPlural(n, "job", "jobs"),
  days: (n) => (n === 1 ? "day" : "days"),
  companiesOf: () => "companies",
  justNow: "just now",
  minutesAgo: (m) => `${m} ${enPlural(m, "minute", "minutes")} ago`,
  hoursAgo: (h) => `${h} ${enPlural(h, "hour", "hours")} ago`,
  daysAgo: (d) => `${d} ${enPlural(d, "day", "days")} ago`,
  croaks: ["Ribbit!", "Ribbit-ribbit!", "New job!", "Kvak!", "Subscribe 🐸", "Ribbiiit!"],
  dailyAria: "New and closed jobs per day over 30 days",
  today: "today",
  ttNew: "New", ttClosed: "Closed", tableDay: "Day",
  dailySub: (n, c) => `<b>${n}</b> came in, <b>${c}</b> closed: `,
  pondGrows: (n) => `the pond grew by ${n}`,
  pondShrinks: (n) => `the pond shrank by ${n}`,
  wd: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  wdLong: ["on Mondays", "on Tuesdays", "on Wednesdays", "on Thursdays", "on Fridays", "on Saturdays", "on Sundays"],
  heatCell: (v, days) => `<b>${v}</b>&nbsp;${EN_T.vacancies(v)} in ${days} days`,
  heatEmpty: "Not enough data yet: the frog is still looking around",
  heatSub: (day, from, to, weekend) => `Most often <b>${day}</b>, <b>${from}:00 to ${to}:00</b> Cyprus time. Weekends get ${weekend}%`,
  lifeEmpty: "We need more closed jobs to work this out. Check back in a couple of weeks 🐸",
  lifeAria: "How long jobs stay open",
  buckets: ["< 3 days", "3–7", "7–14", "14–30", "30–60", "60+"],
  bucketTip: (i, label) => `Open ${label}${i ? " days" : ""}`,
  lifeSub: (n, small) => `Based on ${n} jobs closed in the last 4 months` + (small ? " (still few, the numbers will settle)" : ""),
  lifeInsight: (med, unit, share) => `Half of the jobs close within <b>${med} ${unit}</b>, ` +
    `${share >= 20 ? `<b>one in ${Math.round(100 / Math.max(share, 1))}</b>` : "a good share"} in the first week. ` +
    "Apply in the first days, which is exactly what the bot is for.",
  empty: "Nothing yet",
  techTip: (n, share) => `in <b>${n}</b>&nbsp;${EN_T.vacancies(n)} (${share}%)`,
  inBot: "In the bot",
  cols: ["Company", "Open", "+ this week", "+ this month"],
  modes: { remote: "remote", hybrid: "hybrid", onsite: "office", unknown: "" },
  latestEmpty: "No new jobs yet: the first check of a company is a baseline",
  heroStatus: (ago, n) => `Last check ${ago} · ${n} ${EN_T.vacancies(n)} in the pond`,
  notifTitle: (n) => `New jobs: ${n}`,
  kpiOpenNote: (hiring, total) => `at ${hiring} of ${total} companies`,
  kpiNewToday: (n) => `+${n} today already`,
  kpiPerDay: (n) => `≈ ${n} a day`,
  kpiLifeNote: (p) => `median; ${p}% close within a week`,
  kpiLifeWait: "counting, needs more history",
  kpiRemoteNote: "of open jobs have no office",
  rolesOther: (n, share) => `${n} more ${enPlural(n, "job", "jobs")} (${share}%) fit none of the fields`,
  demo: "DEMO DATA",
  pulseSub: (time) => `Only jobs that pass the bot's filter: Cyprus and remote roles open to Cyprus. Updated at ${time} Cyprus time`,
  lastScan: (ago) => `last check: ${ago}`,
  statsDown: 'Stats are unavailable right now. <a href="?demo#pulse">See the demo data</a>',
  labels: {
    roles: {
      qa: "QA and testing", devops: "DevOps / SRE", security: "Security", data: "Data / ML", mobile: "Mobile",
      gamedev: "Gamedev", frontend: "Frontend", fullstack: "Fullstack", embedded: "Embedded and systems", backend: "Backend",
      design: "Design", product: "Product and projects", analyst: "Analytics", marketing: "Marketing and content",
      presales: "Solutions and presales", sales: "Sales and BD", support: "Support", hr: "HR and recruiting",
      finance: "Finance, risk, legal", operations: "Operations", office: "Office and admin",
      leadership: "Leadership", dev: "Engineering, stack not named", other: "Other",
    },
    seniority: { intern: "Internship", junior: "Junior", middle: "Middle", senior: "Senior", lead: "Lead and above", unspecified: "Not stated" },
    modes: { remote: "Remote", hybrid: "Hybrid", onsite: "Office", unknown: "Not stated" },
    cities: { limassol: "Limassol", nicosia: "Nicosia", larnaca: "Larnaca", paphos: "Paphos", cyprus: "Cyprus, town not stated", remote: "Remote" },
  },
};

export const T = lang === "ru" ? RU : EN_T;
