"""Бизнес-план Sila для России: the business plan rebuilt for the Russian market, written in Russian.

Not a translation of build_plan.py, but the same argument in the same order of ideas: the problem, what the state gets,
what the trade gets, then the plan. The plan starts from the mandate, as CargoX's did in Egypt (owner, 10 Nov): Russia has
no channel for the trade documents themselves before arrival (preliminary information, the new checkpoint technology,
СПОТ and automatic release all run on declared data; research/notes/15_ext_russia_market.md §9), so a Government decision
makes every import's documents go through Sila before the goods arrive: a trial in 2027, the rule from 2028, the fee paid
by the foreign supplier, as in Egypt. Sila also declares as a customs representative (no rule change), then the same rule
goes to the whole EAEU. Russian precedents for such a rule: electronic transport documents (140-ФЗ), СПОТ (101-ФЗ), digital
marking with an operator under an agreement with the state.

Words: Russian practice in plain terms (партия, декларация, предварительная информация, выпуск, таможенный
представитель), no abbreviations a reader outside customs wouldn't know, titles one clear claim in one line, no lists of
parties where "all parties" says it (owner, 9 Nov).

The design is build_plan.py's: its helpers, styles and slide frame, imported; the helpers that hold English words are
given their Russian here. Figures and sources: research/notes/15_ext_russia_market.md; the revenue:
research/models/russia-financials/plan.py.

    python3 build_plan_ru.py && NODE_PATH=$(npm root -g) DECK=plan-ru node render.js --previews
"""
import os
import build_plan as P
from build_plan import (at, title, bubble, item, tick, svg, stat, tile, ic, mix, journey_col, journey_band, comp_card, tl_point,
                        NAVY, INK, BODY, MUTED, FAINT, SEA, SEA_SOFT, LINE, OK, OK_SOFT, BAD, BAD_SOFT, PALE, CARD_LINE, RULE_DARK, IMG)

HERE = os.path.dirname(os.path.abspath(__file__))
SLIDES = []


def slide(body, src="", hero=None):
    SLIDES.append((body, src, hero))


def say(html, pairs):
    """an English helper's words in Russian"""
    for en, ru in pairs:
        assert en in html, en
        html = html.replace(en, ru)
    return html


def band(text, color=SEA, bg=SEA_SOFT, y=None, x=120, w=1680):
    inner = (f'<div style="min-height:70px;border-radius:14px;background:{bg};border:1px solid {mix(color, .22, bg)};display:flex;'
             f'align-items:center;gap:16px;padding:16px 26px"><span style="font-size:20px;line-height:1.45;color:{NAVY}">{text}</span></div>')
    return at(x, y, w, inner)


def divider(head, line, points):
    """a section's opening, as in the government deck: dark, its name and promise, and what the section holds"""
    rows = "".join(f'<p style="font-size:27px;line-height:1.35;font-weight:500;color:#fff;margin-top:{0 if k == 0 else 26}px">{t}</p>'
                   for k, t in enumerate(points))
    slide(at(120, 0, 1680, f'<div style="height:1080px;display:grid;grid-template-columns:1fr 1fr;gap:120px;align-items:center">'
                           f'<div><div style="font-size:84px;font-weight:600;line-height:1.08;color:#fff">{head}</div>'
                           f'<p style="margin-top:30px;font-size:30px;line-height:1.4;color:{PALE}">{line}</p></div>'
                           f'<div style="border-left:2px solid {mix("#ffffff", .2, NAVY)};padding:8px 0 8px 56px">{rows}</div></div>'), hero="dark")


# Cyrillic from the same Inter (the deck's own files are Latin only): the system's Inter, cut to Cyrillic, ₽ and №
CYR = "U+0400-04FF,U+2116,U+20BD"
CSS = P.CSS + "".join(f'@font-face{{font-family:"{fam}";src:url(assets/fonts/{f}-cyrillic-{w}-normal.woff2) format("woff2");font-weight:{w};unicode-range:{CYR}}}'
                      for fam, f in (("Inter", "inter"), ("Inter Display", "inter-display")) for w in (400, 500, 600))
B = '<b style="font-weight:600">'

# ================================================================================================= 1 обложка
COVER_TEXT = ('<div style="font-size:84px;font-weight:600;line-height:1.05">Бизнес-план</div>'
              f'<p style="margin-top:30px;font-size:36px;line-height:1.3;font-weight:500;color:{NAVY}">Внешняя торговля и таможня на одной платформе</p>'
              f'<p style="margin-top:14px;font-size:27px;line-height:1.45;color:{INK};max-width:900px">Все участники внешнеторговой сделки, от поставщика до таможни, в одной экосистеме.</p>')
slide(f"""
{at(120, 64, 1180, COVER_TEXT)}
""", hero="cover-film.jpg")

# ================================================================================================= 2 резюме
EXEC = [
    ("Sila: платформа для внешней торговли и таможенного оформления.", "Все участники сделки, от иностранного поставщика до таможни, работают в одной экосистеме. Каждый документ загружает тот, кто его выдал; Sila сверяет его с остальными документами и с требованиями закона, и им пользуются все, кому он нужен. Таможня и разрешительные органы видят партию до отгрузки и заранее планируют контроль."),
    ("Проблема.", "Импорт России в 2025 году составил 279 млрд $. Документы к нему передаются копиями по почте и в мессенджерах. Сведения о грузе таможня получает от перевозчика заранее, а сами документы видит только при декларировании, в копиях от декларанта; стоимость и происхождение часто проверяются уже после выпуска."),
    ("Продукт работает от начала до конца,", "от регистрации компании до декларации. Российские участники работают в Sila бесплатно. Sila зарабатывает на обязательной подаче документов, за которую платит иностранный поставщик, и на декларировании, если импортёр поручает его Sila."),
    ("План.", "Пробный период с ФТС в 2027 году, затем решение Правительства: с 2028 года документы к каждому импорту подаются через Sila до прибытия товаров, как через CargoX в Египте. Поставщик платит 3 000 ₽ за партию. С 2028 года Sila декларирует и сама, как таможенный представитель. Выручка по плану: 7,7 млрд ₽ в 2030 году и 9,1 млрд ₽ в 2035 году."),
]

PATH = [("Ценность, 2027", "Бесплатно для участников; пробный период с ФТС"),
        ("Обязательная подача, 2028", "Документы к каждому импорту через Sila; платит поставщик"),
        ("Декларирование, 2028", "Sila в реестре ФТС; импортёр платит за декларацию"),
        ("Весь ЕАЭС, 2030", "Тот же порядок для всего союза")]


def path_strip(x, y, w, h=118):
    P.PATH = PATH
    return say(P.path_strip(x, y, w, h), [("In parallel, from launch:", "Параллельно, с запуска:"),
                                          ("government technology contracts, from customs to any government system", "государственные ИТ-контракты на основе платформы, от ФТС до любого ведомства")])


slide(f"""
{title("Резюме")}
{at(120, 192, 880, '<div class="txt">' + "".join(f'<p style="font-size:18.5px;margin-bottom:13px"><b>{h}</b> {t}</p>' for h, t in EXEC) + '</div>')}
<div style="position:absolute;left:1060px;top:196px;width:740px;height:510px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:22px">
 {tile("279 млрд $", "импорт России в 2025 году; документы к нему ходят копиями")}
 {tile("≈ 2,4 млн", "импортных деклараций в год, у каждой свой комплект документов")}
 {tile("До отгрузки", "таможня и разрешительные органы видят проверенные документы каждой партии", SEA)}
 {tile("≈ 7,7 млрд ₽", "выручки в 2030 году по плану, около 9,1 млрд ₽ в 2035 году")}
</div>
{path_strip(120, 780, 1680)}
""", src="Импорт: ФТС («Коммерсантъ», 11.02.2026). Декларации: итоговый доклад ФТС за 2025 год (3,88 млн), доля импорта оценена. Египет: CargoX и WCO News 99. Выручка: модель плана, раздел «Бизнес-модель».")

# ================================================================================================= 3 рынок
FLOW = [("package", "Поставщик", "присылает импортёру инвойс и упаковочный лист по почте"),
        ("ship", "Перевозчик", "выдаёт коносамент или накладную экспедитору"),
        ("landmark", "Импортёр", "пересылает копии в банк для валютного контроля"),
        ("file-check", "Таможенный представитель", "получает сканы и загружает их в электронный архив декларанта")]
WHO = [("file-check", "≈ 1 400", "таможенных представителей в реестре ФТС"),
       ("server", "16", "центров электронного декларирования ФТС"),
       ("landmark", "от 3 млн ₽", "импортный контракт ставится на учёт в банке"),
       ("flask-conical", "Ведомства", "выдают разрешительные документы на товар")]

slide(f"""
{title("2,4 млн импортных партий в год без общей системы документов")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {stat("279 млрд $", "Импорт, 2025", "−1,4% к 2024 году, по данным ФТС")}
 {stat("≈ 2,4 млн", "Импортных деклараций в год", "Оценка: из 3,88 млн деклараций")}
 {stat("5,35 млн TEU", "Контейнеров в морских портах", "2025 год; Владивосток первый")}
 {stat("39%", "Импорта из Китая", "Около 109 млрд $ в 2025 году")}
</div>
{at(120, 452, 1000, f'<div class="card" style="padding:34px 36px;height:452px;display:flex;flex-direction:column"><div class="h3">Как документы партии ходят сегодня</div>'
    + "".join(f'<div class="row" style="align-items:center;gap:16px;margin-top:{22 if k == 0 else 16}px">{bubble(i, 44)}<p style="font-size:19.5px;line-height:1.4;color:{BODY}"><b style="font-weight:600;color:{NAVY}">{a}</b> {b}</p></div>' for k, (i, a, b) in enumerate(FLOW))
    + f'<p style="font-size:20px;line-height:1.45;color:{NAVY};font-weight:600;margin-top:auto;padding-top:16px;border-top:1px solid {LINE}">У каждого своя копия. Сверить копии между собой и с источником некому.</p></div>')}
{at(1160, 452, 640, f'<div class="card" style="padding:34px 36px;height:452px;display:flex;flex-direction:column;justify-content:space-between"><div class="h3">Кто работает с документами</div>'
    + "".join(f'<div class="row" style="align-items:center;gap:18px">{bubble(i, 52)}<div><span style="font-size:24px;font-weight:600;color:{NAVY}">{a}</span> <span style="font-size:18px;color:{BODY}">{b}</span></div></div>' for i, a, b in WHO)
    + '</div>')}
""", src="Импорт: ФТС («Коммерсантъ», 11.02.2026). Декларации: итоговый доклад ФТС за 2025 год; доля импорта оценена по Центральной электронной таможне (63%). Контейнеры: Delo Group (alta.ru). Китай: Институт Гайдара, Мониторинг № 3 (2026). Реестр: alta.ru (02.10.2026). Валютный контроль: Инструкция Банка России 181-И.")

# ================================================================================================= 4 как оформляется импорт сегодня
P.JX = [120, 660, 1260, 1800]
AXIS_RU = [(">Order<", ">Заказ<"), (">Departure<", ">Отгрузка<"), (">Arrival<", ">Прибытие<"), (">Release<", ">Выпуск<")]


def journey_axis(sea_label="В пути: недели", sea_color=FAINT):
    return say(P.journey_axis(sea_label=sea_label, sea_color=sea_color), AXIS_RU)


TODAY_BEFORE = [("mail", "Документы приходят по почте и в мессенджерах", "Инвойс и упаковочный лист от поставщика, коносамент от перевозчика, контракт для банка: у каждого своя копия, полного комплекта нет ни у кого."),
                ("scan-line", "Их никто не сверяет между собой", "Расхождение в весе, цене или коде товара обнаружится на таможне, когда исправлять его дороже всего.")]
TODAY_AFTER = [("pen-tool", "Декларацию заполняют по сканам", "Таможенный представитель переносит данные из копий и загружает копии в электронный архив декларанта."),
               ("hourglass", "Инспектор запрашивает документы", "Автоматически выпускается 28% деклараций. По остальным таможня может запросить документы и продлить выпуск до 10 рабочих дней."),
               ("file-x", "Стоимость проверяют после выпуска", "Товар выпускают под обеспечение; проверка после выпуска идёт до трёх лет: доначисления, запросы оригиналов.")]
AT_SEA_EMPTY = (f'<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 34px">'
                f'{bubble("hourglass", 84, BAD, BAD_SOFT)}'
                f'<div style="font-size:24px;font-weight:600;color:{NAVY};margin-top:26px">Таможня получает сведения о грузе, но не документы</div>'
                f'<p style="font-size:19px;line-height:1.45;color:{BODY};margin-top:12px">Перевозчик подаёт предварительную информацию: что везут, сколько и на чём. С 1 октября 2026 года в автомобильных пунктах пропуска её проверяют автоматически. Инвойс, контракт и сертификаты таможня до прибытия не видит.</p></div>')

slide(f"""
{title("Документы партии таможня видит только при декларировании")}
{journey_axis()}
{journey_col(P.JX[0], P.JX[1] - 20, "До отгрузки", TODAY_BEFORE, BAD, BAD_SOFT)}
{at(P.JX[1] + 20, 268, P.JX[2] - P.JX[1] - 40, f'<div style="height:560px;border-radius:20px;border:2px dashed {mix(BAD, .35)};background:{mix("#ffffff", .55)}">{AT_SEA_EMPTY}</div>')}
{journey_col(P.JX[2] + 20, P.JX[3], "После прибытия", TODAY_AFTER, BAD, BAD_SOFT)}
{journey_band("hourglass", "Доначисления по итогам таможенных проверок: 35,2 млрд ₽ за первое полугодие 2026 года, на 25% больше, чем годом ранее.", BAD, BAD_SOFT)}
""", src="ТК ЕАЭС: ст. 11 (предварительная информация), 119 (сроки выпуска), 121 (выпуск под обеспечение), гл. 50 (контроль после выпуска); Приказ ФТС 455 от 27.05.2026 (автомобильные пункты пропуска); электронный архив декларанта; доначисления: ФТС («Ведомости», август 2026 года).")

# ================================================================================================= 5 издержки
TRADER = [("12–26 тыс. ₽", "За декларацию таможенному представителю, по открытым прайсам; данные переносятся со сканов вручную"),
          ("до 10 дней", "Продление выпуска, когда таможня запрашивает документы; хранение и простой оплачивает импортёр"),
          ("35,2 млрд ₽", "Доначислено по итогам таможенных проверок за первое полугодие 2026 года, на 25% больше, чем годом ранее"),
          ("≈ 20%", "Импортных деклараций идёт через «серых» брокеров, по оценке участников рынка; отвечает импортёр")]
STATE = [("до 300 млрд ₽", "За пять лет можно вернуть в бюджет, пресекая схемы с поддельными инвойсами, по оценке главы ФТС"),
         ("≈ 59 млрд ₽", "Стоит каждый процент собираемости при 5,91 трлн ₽ таможенных платежей 2025 года"),
         ("56,4 млрд ₽", "Нарушений выявили проверки после выпуска в 2024 году, на 58% больше, чем годом ранее"),
         ("9,5 млрд ₽", "Авансов за импорт среди подозрительных переводов за рубеж в 2025 году, по данным Банка России")]


def cost_rows(rows):
    return "".join(f'<div style="display:grid;grid-template-columns:250px 1fr;gap:24px;align-items:center;padding:14px 0;border-top:1px solid {LINE}"><div class="num" style="font-size:34px;color:{BAD}">{a}</div><p style="font-size:18.5px;line-height:1.45;color:{BODY}">{b}</p></div>' for a, b in rows)


slide(f"""
{title("Непроверенные документы обходятся бизнесу и бюджету")}
<div style="position:absolute;left:120px;top:196px;width:1680px;height:770px;display:grid;grid-template-columns:1fr 1fr;gap:40px">
 <div class="card" style="padding:36px 40px;display:flex;flex-direction:column">
  <div class="row" style="align-items:center;gap:16px">{bubble("banknote", 56, BAD, BAD_SOFT)}<div class="h3" style="font-size:26px">Издержки бизнеса</div></div>
  <div style="margin-top:12px;flex:1;display:flex;flex-direction:column;justify-content:space-around">{cost_rows(TRADER)}</div>
  <p style="font-size:19px;line-height:1.45;color:{NAVY};font-weight:500;padding-top:18px;border-top:1px solid {LINE}">Банк, таможенный представитель и таможня запрашивают один и тот же комплект документов, каждый отдельно.</p>
 </div>
 <div class="card" style="padding:36px 40px;display:flex;flex-direction:column">
  <div class="row" style="align-items:center;gap:16px">{bubble("landmark", 56, BAD, BAD_SOFT)}<div class="h3" style="font-size:26px">Потери государства</div></div>
  <div style="margin-top:12px;flex:1;display:flex;flex-direction:column;justify-content:space-around">{cost_rows(STATE)}</div>
  <p style="font-size:19px;line-height:1.45;color:{NAVY};font-weight:500;padding-top:18px;border-top:1px solid {LINE}">Всё это выявляется после выпуска, когда товар уже продан.</p>
 </div>
</div>
""", src="Прайсы представителей: selsup.ru (август 2026 года); сроки выпуска: ТК ЕАЭС, ст. 119; доначисления: ФТС («Ведомости», август 2026 года); «серые» брокеры: tks.ru (05.08.2026); 300 млрд ₽ и 56,4 млрд ₽: В. Пикалев, интервью РБК (pravo.ru, август 2025 года); платежи: коллегия ФТС; переводы: Банк России, обзор за 2025 год.")

# ================================================================================================= ДЛЯ ГОСУДАРСТВА
divider("Для государства", "Sila даёт ФТС то, чего не хватает её собственным мерам: документы от тех, кто их выдал, проверенные до прибытия товаров",
        ["Меры ФТС и что даёт им Sila", "Что получают таможня, Банк России и разрешительные органы", "Обязательная подача документов: как в Египте, по российским прецедентам"])

# ================================================================================================= 6 меры ФТС
P.EVENTS = [("2020 → 2030", "Стратегия развития таможенной службы: все таможенные операции автоматически к 2030 году", "Документы, которым можно доверять: условие автоматического выпуска"),
            ("Июль 2026", "СПОТ: импортёр заранее уведомляет о поставке из ЕАЭС и вносит обеспечение по НДС", "Тот же принцип для всего импорта: сначала документы, потом ввоз"),
            ("Октябрь 2026", "Пункты пропуска: предварительную информацию проверяют автоматически, до прибытия машины", "К сведениям перевозчика добавляются документы сделки от тех, кто их выдал"),
            ("Декабрь 2026", "Автоматический выпуск по заявлению до подачи декларации, если нет расхождений и не нужны оригиналы", "Расхождения устранены до отгрузки, оригиналы не нужны: документы получены от источника"),
            ("Сегодня", "Поддельные инвойсы, сертификаты и контракты занижают стоимость в десятки раз, по словам главы ФТС", "Каждый документ поступает от того, кто его выдал, и сверяется до прибытия товаров")]


def event_rows():
    return say(P.event_rows(), [("<div>When</div>", "<div>Когда</div>"), ("<div>What is happening</div>", "<div>Что делает государство</div>"),
                                ("<div>What Sila builds for it</div>", "<div>Что даёт Sila</div>")])


slide(f"""
{title("Все новые меры ФТС ведут к тому, что уже делает Sila")}
{event_rows()}
""", src="Распоряжения Правительства 1388-р (23.05.2020) и 2401-р (07.09.2026); СПОТ: 101-ФЗ и 102-ФЗ от 17.04.2026, ФНС; Приказы ФТС 455 от 27.05.2026 и 640 от 17.07.2026; В. Пикалев, интервью РБК (pravo.ru, 05.08.2025).")

# ================================================================================================= гос 1: что получает государство
GOV_PAIRS = [("ФТС", ("Поддельные инвойсы", "Занижают стоимость в десятки раз; пресечение схем даст до 300 млрд ₽ за пять лет, по оценке главы ФТС. Выявляются после выпуска."),
                      ("Стоимость сверена до выпуска", "Инвойс сравнивается с контрактом, проформой, транспортным документом и ценами импорта таких же товаров.")),
             ("ФТС", ("Автоматически выпускается 28% деклараций", "Система управления рисками оценивает заявленные сведения; документы к ним остаются копиями декларанта."),
                      ("Документы, которым можно доверять", "Получены от тех, кто их выдал, и проверены до прибытия: основание для автоматического выпуска без роста рисков.")),
             ("Банк России", ("Вывод средств под видом импорта", "9,5 млрд ₽ авансов за импорт среди подозрительных переводов за рубеж в 2025 году."),
                             ("Оплата сверена с ввозом", "Банк видит в одном комплекте контракт, отгрузку, транспортный документ и декларацию.")),
             ("Разрешительные органы", ("Проверка, когда товар уже прибыл", "Разрешительные документы проверяются на складе временного хранения; недостающее запрашивается из-за рубежа."),
                                       ("Проверка до прибытия", "Сертификаты и декларации соответствия, фитосанитарные и ветеринарные сертификаты проверены, пока товар в пути."))]


def gov_pairs(rh=132):
    out = [title("Что получают ФТС, Банк России и разрешительные органы"),
           at(120, 192, 830, f'<span style="font-size:22px;font-weight:600;color:{BAD}">Сегодня</span>'),
           at(1010, 192, 790, f'<span style="font-size:22px;font-weight:600;color:{OK}">С Sila</span>')]
    y0, gap = 244, 16
    for k, (who, (h1, l1), (h2, l2)) in enumerate(GOV_PAIRS):
        y = y0 + k * (rh + gap)
        out.append(at(120, y, 830, f'<div class="card" style="height:{rh}px;padding:0 28px;display:flex;flex-direction:column;justify-content:center">'
                                   f'<div style="font-size:15px;font-weight:600;color:{MUTED}">{who}</div>'
                                   f'<div style="font-size:21px;font-weight:600;color:{NAVY};margin-top:2px">{h1}</div><p style="font-size:17.5px;line-height:1.4;color:{BODY};margin-top:4px">{l1}</p></div>'))
        out.append(at(965, y + rh // 2 - 15, 30, ic("arrow-right", 30, SEA, 2.2)))
        out.append(at(1010, y, 790, f'<div class="card" style="height:{rh}px;padding:0 28px;display:flex;flex-direction:column;justify-content:center;border-color:{mix(OK, .3, "#ffffff")}">'
                                    f'<div style="font-size:21px;font-weight:600;color:{NAVY}">{h2}</div><p style="font-size:17.5px;line-height:1.4;color:{BODY};margin-top:4px">{l2}</p></div>'))
    out.append(band(B + "Для государства бесплатно.</b> Системы ФТС и ведомств не меняются; все решения остаются за таможней, банками и разрешительными органами.", OK, OK_SOFT, y=y0 + len(GOV_PAIRS) * (rh + gap) + 14))
    return "\n".join(out)


slide(gov_pairs(), src="В. Пикалев (pravo.ru, август 2025 года); итоговый доклад ФТС за 2025 год; Банк России: обзор о выводе средств за рубеж за 2025 год (cbr.ru); Инструкция Банка России 181-И; ТК ЕАЭС.")

# ================================================================================================= гос 2: рабочее место таможни
GOV6 = [("eye", "Импорт до прибытия", "По степени риска, по каждому посту"),
        ("coins", "Стоимость и происхождение", "Сумма платежей под риском по каждой партии"),
        ("flask-conical", "Планирование контроля", "Досмотр и отбор проб назначаются до прибытия"),
        ("file-search", "Проверка любого документа", "По номеру или полученной копии"),
        ("chart-no-axes-column", "Ежемесячная справка", "Для руководителя каждой таможни"),
        ("monitor", "Без доработки систем ФТС", "Решения принимаются в системах ФТС и ведомств")]

slide(f"""
{title("Таможня и ведомства видят импорт до отгрузки")}
{P.screen(120, 190, 975, "screen-customs-desk.jpg", "Таможня: партии по степени риска", "Повторно использованный инвойс, неподтверждённая преференция, расхождение в весе", 2311 / 1274)}
{P.screen(1135, 190, 665, "screen-agency-plan.jpg", "Разрешительный орган: план контроля", "Досмотр в порту назначен, пока товар в пути", 1541 / 1246)}
<div style="position:absolute;left:120px;top:842px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);column-gap:28px;row-gap:22px">
{"".join(item(i, h, t, size=40, hs=18, ls=16) for i, h, t in GOV6)}
</div>
""", src="Платформа Sila на демонстрационных партиях (15.10.2026); интерфейс на английском и арабском языках, русская версия к запуску в России; research 18 §3–§9, 06, 20.")

# ================================================================================================= гос 3: платежи под риском
VALUE3 = [("Заниженная стоимость", "Цена в инвойсе сравнивается с ценами импорта таких же товаров; отклонение показывается вместе с суммой платежей под риском."),
          ("Неподтверждённая преференция", "Тарифная преференция без надлежащего сертификата происхождения выявляется до выпуска."),
          ("Повторно использованные документы", "Инвойс или коносамент, уже предъявленные по другой партии, видны сразу.")]
VALUE_GAIN = [("Больше платежей", "Расхождения выявляются до выпуска, а не при контроле после него."),
              ("Меньше споров", "Документ получен от того, кто его выдал; запрашивать оригинал через год не нужно."),
              ("Решение за таможней", "Основой стоимости остаётся цена сделки (ТК ЕАЭС, ст. 39); отметка показывает инспектору, куда смотреть.")]


def flag_example():
    """an example of a value flag, as the officer's desk shows it: the payments on the declared value and at import prices"""
    bar = lambda label, v, w, color: (f'<div style="margin-top:14px"><div class="row" style="justify-content:space-between;font-size:17px;color:{BODY}">'
                                      f'<span>{label}</span><span style="font-weight:600;color:{NAVY}">{v}</span></div>'
                                      f'<div style="height:12px;border-radius:6px;background:{LINE};margin-top:6px"><div style="height:12px;border-radius:6px;width:{w}%;background:{color}"></div></div></div>')
    chip = lambda t: f'<span style="font-size:15.5px;color:{NAVY};border:1px solid {CARD_LINE};border-radius:8px;padding:6px 12px;background:#fff">{t}</span>'
    return (f'<p style="font-size:16px;color:{MUTED};margin-bottom:10px">Пример: партия на рабочем месте инспектора</p>'
            f'<div class="card" style="padding:28px 30px">'
            f'<div style="font-size:15px;color:{MUTED};font-family:ui-monospace,monospace">SF-26-0412</div>'
            f'<div style="font-size:22px;font-weight:600;color:{NAVY};margin-top:2px">Светодиодные светильники · Китай → порт Санкт-Петербург</div>'
            f'<div style="font-size:16px;color:{MUTED};margin-top:2px">Прибытие через 9 дней</div>'
            f'<div class="row" style="justify-content:space-between;align-items:center;margin-top:18px;padding:14px 16px;border-radius:12px;background:{BAD_SOFT}">'
            f'<span style="font-size:18px;font-weight:600;color:{BAD}">Цена значительно ниже импортных цен</span>'
            f'<span style="font-size:18px;font-weight:600;color:{BAD}">под риском 3,1 млн ₽</span></div>'
            f'<p style="font-size:17.5px;line-height:1.45;color:{BODY};margin-top:14px">Стоимость в инвойсе значительно ниже средней цены импорта таких товаров в Россию.</p>'
            + bar("Пошлина и НДС по заявленной стоимости", "2,5 млн ₽", 45, MUTED) + bar("Пошлина и НДС по ценам импорта", "5,6 млн ₽", 100, BAD)
            + f'<div class="row" style="gap:10px;margin-top:20px;flex-wrap:wrap">{chip("Проверка до прибытия")}{chip("Запрос импортёру")}{chip("Решение инспектора")}</div>'
            f'</div>')


slide(f"""
{title("Недобор платежей виден до прибытия, а не после выпуска")}
{at(120, 200, 820, "".join(f'<div class="card" style="padding:22px 30px;margin-bottom:{0 if k == 2 else 14}px"><div class="h3" style="font-size:24px">{h}</div>'
                          f'<p style="font-size:19px;line-height:1.45;color:{BODY};margin-top:8px">{t}</p></div>' for k, (h, t) in enumerate(VALUE3)))}
{at(1000, 176, 800, flag_example())}
{at(120, 708, 1680, f'<div class="card dark" style="padding:28px 38px;display:grid;grid-template-columns:repeat(3,1fr);gap:44px">' + "".join(
    f'<div><div style="font-size:22px;font-weight:600;color:#fff">{h}</div><p style="font-size:18px;line-height:1.45;color:{PALE};margin-top:6px">{t}</p></div>' for h, t in VALUE_GAIN) + '</div>')}
""", src="ТК ЕАЭС, ст. 38–39 (метод по стоимости сделки) и гл. 50 (контроль после выпуска); НДС 22% с 01.01.2026 (425-ФЗ). Партия на слайде условная, расчёт иллюстративный.")

# ================================================================================================= гос 4: стратегия ФТС
NOW = [("server", "Декларирование сегодня", "Декларации подаются электронно, 86% регистрируются автоматически. Автоматически выпускается 28%: система управления рисками оценивает заявленные сведения, а документы к ним остаются копиями декларанта."),
       ("scale", "Контроль после выпуска", "Стоимость и происхождение проверяются после выпуска: доначисления, запросы оригиналов через год. По делу А78-2989/2024 суды указали: сомнение требует проверки у органа, выдавшего документ."),
       ("hourglass", "Чего не хватает до 100%", "Документов, которым можно доверять: полученных от тех, кто их выдал, и проверенных до прибытия товаров. Системы для автоматического выпуска у ФТС уже есть.")]
BRINGS = [("users", "Все участники сделки", "Документы от тех, кто их выдал, в одном комплекте"),
          ("shield-check", "Проверка до прибытия", "Стоимость, происхождение, сверка документов"),
          ("blocks", "Данные для системы управления рисками", "По модели данных Всемирной таможенной организации и ЕАЭС"),
          ("lock", "Государственный уровень", "Хостинг в России, квалифицированная подпись, аудит, русский язык")]

slide(f"""
{title("Для автоматического выпуска не хватает надёжных документов")}
<div style="position:absolute;left:320px;right:320px;top:208px;height:3px;background:linear-gradient(90deg,{LINE},{SEA})"></div>
{tl_point(320, "2020", "Стратегия утверждена: 50% автоматизированных операций к 2024 году, 100% к 2030 году")}
{tl_point(960, "2025", "Автоматически регистрируется 86% деклараций, выпускается 28%")}
{tl_point(1600, "2030", "Цель: все таможенные операции автоматически", NAVY, True)}
<div style="position:absolute;left:120px;top:392px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
{"".join(f'<div class="card" style="padding:28px 30px;height:256px"><div class="row" style="align-items:center;gap:14px">{bubble(i, 46)}<div class="h3" style="font-size:22px">{h}</div></div>'
         f'<p style="font-size:17.5px;line-height:1.45;color:{BODY};margin-top:14px">{t}</p></div>' for i, h, t in NOW)}
</div>
{at(120, 676, 1680, f'<div class="card dark" style="padding:30px 36px"><div style="font-size:23px;font-weight:600;color:#fff">Что Sila даёт автоматическому выпуску</div>'
    '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:28px;margin-top:20px">'
    + "".join(f'<div>{ic(i, 30, PALE)}<div style="font-size:20px;font-weight:600;line-height:1.3;color:#fff;margin-top:14px">{h}</div><p style="font-size:17px;line-height:1.4;color:{PALE};margin-top:6px">{t}</p></div>' for i, h, t in BRINGS)
    + '</div></div>')}
""", src="Распоряжение Правительства 1388-р (23.05.2020), изменения 2401-р (07.09.2026); итоговый доклад ФТС за 2025 год; Приказ ФТС 640 от 17.07.2026; дело А78-2989/2024 (tks.ru, 27.05.2026).")

# ================================================================================================= гос 5: опыт других стран
CASES = [("Египет", "Подача документов до отгрузки обязательна для морских перевозок с октября 2021 года", [("16–29 → 3–9 дней", "Срок выпуска, по данным оператора единого окна (WCO News 99)"), ("+13%", "Таможенные доходы, по данным того же оператора"), ("26 ведомств, 30 портов", "Подключены к единому окну, по данным CargoX")]),
         ("Саудовская Аравия", "Единое окно FASAH и программа выпуска за два часа", [("12 дней → около 2 часов", "Срок оформления, 2017–2022 годы, по данным ZATCA"), ("26 ведомств", "Участвуют в программе выпуска за два часа (2023)")]),
         ("Руанда", "Электронное единое окно с 2012 года", [("11 дней → 34 часа", "Срок оформления импорта, 2012–2014 годы (исследование ASYCUDA)"), ("до 18 млн $", "Экономия торговых издержек, по оценке TradeMark Africa")])]
MACRO3 = [("≈ 59 млрд ₽", "Каждый процент собираемости при 5,91 трлн ₽ таможенных платежей в год."),
          ("−1% торговли", "За каждый дополнительный день ожидания отгрузки, по исследованию Всемирного банка по 126 странам."),
          ("28% → 100%", "Доля автоматического выпуска сегодня и цель полной автоматизации операций к 2030 году.")]


def case_card(name, what, nums):
    rows = "".join(f'<div style="padding:16px 0;border-top:1px solid {LINE}"><div class="num" style="font-size:30px;color:{OK}">{a}</div>'
                   f'<p style="font-size:17px;line-height:1.4;color:{BODY};margin-top:6px">{b_}</p></div>' for a, b_ in nums)
    return (f'<div class="card" style="padding:28px 30px;height:480px"><div class="h3" style="font-size:26px">{name}</div>'
            f'<p style="font-size:17.5px;line-height:1.4;color:{MUTED};margin:6px 0 10px">{what}</p>{rows}</div>')


slide(f"""
{title("Документы до прибытия: быстрее выпуск, выше собираемость")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(case_card(n, w, x) for n, w, x in CASES)}
</div>
{at(120, 706, 1680, f'<div class="card dark" style="padding:28px 38px"><div style="font-size:22px;font-weight:600;color:#fff">Что это означает для России</div>'
    f'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:44px;margin-top:18px">' + "".join(
    f'<div><div class="num" style="font-size:28px;color:#fff">{a}</div><p style="font-size:17.5px;line-height:1.45;color:{PALE};margin-top:6px">{b_}</p></div>' for a, b_ in MACRO3) + '</div></div>')}
""", src="Египет: WCO News 99 (2022), CargoX; Саудовская Аравия: ZATCA, WCO News; Руанда: исследование ASYCUDA, TradeMark Africa; Djankov, Freund, Pham, Trading on Time (Всемирный банк, 2006); таможенные платежи: ФТС, 2025 год.")

# ================================================================================================= гос 6: обязательная подача
STEPS3 = [("Пробный период, 2027", "Поставщики подают документы через Sila добровольно; центр электронного декларирования сравнивает срок выпуска и доначисления с прошлыми месяцами."),
          ("Обязательно с 2028 года", "Решение Правительства: документы к каждому импорту подаются через Sila до прибытия товаров; плату вносит иностранный поставщик."),
          ("Приоритет при выпуске", "Партии с проверенным комплектом документов выпускаются автоматически, по заявлению до подачи декларации.")]
MEASURE = ["Срок от прибытия до выпуска", "Доля автоматического выпуска", "Платежи под риском, выявленные до выпуска", "Запросы документов на одну декларацию"]
PRECEDENT = [("Перевозочные документы", "только электронно, через аккредитованных операторов, с 1 сентября 2026 года (140-ФЗ)"),
             ("СПОТ", "уведомление о поставке из ЕАЭС до ввоза, с обеспечением по НДС (101-ФЗ)"),
             ("Маркировка", "оператор по соглашению с государством, плата 50 копеек за код")]


def steps_strip(y=200, h=220, gap=44):
    bw = (1680 - gap * (len(STEPS3) - 1)) / len(STEPS3)
    out = []
    for i, (head, line) in enumerate(STEPS3):
        bx = 120 + i * (bw + gap)
        out.append(at(round(bx), y, round(bw), f'<div class="card{" dark" if i == 2 else ""}" style="height:{h}px;padding:30px 32px;display:flex;flex-direction:column">'
                                               f'<div style="font-size:24px;font-weight:600;color:{"#fff" if i == 2 else NAVY}">{head}</div>'
                                               f'<p style="font-size:19px;line-height:1.5;color:{PALE if i == 2 else BODY};margin-top:8px">{line}</p></div>'))
        if i < len(STEPS3) - 1:
            out.append(at(round(bx + bw + 8), y + h // 2 - 14, 28, ic("arrow-right", 28, SEA, 2.2)))
    return "".join(out)


slide(f"""
{title("Пробный период в 2027 году, обязательная подача с 2028 года")}
{steps_strip()}
{at(120, 476, 820, f'<div class="card" style="padding:32px 36px;height:330px"><div class="h3" style="font-size:24px">Что измеряется в пробный период</div>'
    + "".join(f'<p style="font-size:21px;line-height:1.4;color:{NAVY};margin-top:18px">{t}</p>' for t in MEASURE) + '</div>')}
{at(980, 476, 820, f'<div class="card dark" style="padding:32px 36px;height:330px;display:flex;flex-direction:column"><div style="font-size:24px;font-weight:600;color:#fff">Обязательные порядки в России уже работают</div>'
    + "".join(f'<p style="font-size:19px;line-height:1.45;color:{PALE};margin-top:16px"><b style="font-weight:600;color:#fff">{h}:</b> {t}</p>' for h, t in PRECEDENT)
    + '</div>')}
{band(B + "Для ФТС и ведомств бесплатно.</b> Их системы не меняются, все решения остаются за ними. Египет прошёл тот же путь: пробный период с апреля 2021 года, обязательная подача с октября.", y=846)}
""", src="140-ФЗ от 07.06.2025; СПОТ: 101-ФЗ от 17.04.2026, ФНС; маркировка: Постановление Правительства 577 от 08.05.2019; Приказ ФТС 640 от 17.07.2026; Египет: закон о таможне 207/2020, CargoX ACI.")

# ================================================================================================= ДЛЯ БИЗНЕСА
divider("Для бизнеса", "Одна партия, один комплект документов: каждый загружает свой документ один раз, и всё проверено до отгрузки",
        ["Кто загружает документы и кто ими пользуется", "Как Sila проверяет каждый документ", "Что меняется, пока груз в пути"])

# ================================================================================================= экосистема
P.SENDS = [("package", "Иностранный поставщик", "Инвойс, упаковочный лист, сертификат происхождения"),
           ("ship", "Экспедитор или перевозчик", "Коносамент, авианакладная, CMR, железнодорожная накладная"),
           ("badge-check", "Органы по сертификации", "Сертификаты и декларации соответствия, фито- и ветсертификаты"),
           ("landmark", "Банк", "Аккредитив, инкассовое поручение"),
           ("building-complex", "Импортёр", "Контракт, условия поставки, коды ТН ВЭД")]
P.USES = [("file-check", "Таможенный представитель", "Данные для декларации, готовые до прибытия"),
          ("shield-check", "Таможня", "Стоимость и происхождение, сверенные с документами от их источника"),
          ("flask-conical", "Разрешительные органы", "Разрешительные документы по каждой позиции"),
          ("landmark", "Уполномоченный банк", "Комплект для валютного контроля и проверки по аккредитиву"),
          ("building-complex", "Импортёр", "Где каждый документ партии и чего не хватает")]
SYNERGY = [("file-check", "Один комплект на партию", "Декларация, банковская проверка и таможенный контроль опираются на одни и те же сведения."),
           ("globe", "Любой транспорт и страна", "Морем, авиа, автомобилем и по железной дороге, из любой страны."),
           ("banknote", "Любые условия расчётов", "Предоплата, отсрочка, инкассо, аккредитив; банк подключается, когда участвует в сделке.")]

slide(f"""
{title("Одна экосистема: каждый документ загружается один раз")}
{say(P.ecosystem(), [(">Sent once, by its source<", ">Загружает тот, кто выдал документ<"), (">Used by every party that needs it<", ">Используют все, кому он нужен<"),
                    (">One file<", ">Одна партия<"), (">Per shipment, checked as each document comes in; each party sees what its role needs<", ">Каждый документ проверяется при поступлении; участник видит то, что относится к его роли<")])}
<div style="position:absolute;left:120px;top:832px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:22px 26px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">{item(i, h, t, SEA, "#fff", 44, 20, 17)}</div>' for i, h, t in SYNERGY)}
</div>
""", src="Платформа Sila в эксплуатации, октябрь 2026 года: сквозные сделки морем (аккредитив и инкассо), авиа и автотранспортом; запросы документов по ссылке, доступ по согласию, данные для декларации и комплект для банка.")

# ================================================================================================= проверки
CHECK3 = [("copy", "Сверка документов между собой", ["Вес, число мест и стоимость в инвойсе, упаковочном листе и транспортном документе",
                                                    "Стороны, порты и даты во всех документах партии", "Сумма, сроки и комплект документов по условиям аккредитива"]),
          ("book-open", "Требования к товару", ["Код ТН ВЭД, ставки, запреты и разрешительные документы по каждой позиции",
                                                "Страна происхождения и право на тарифную преференцию", "Цена в сравнении с ценами импорта таких же товаров"]),
          ("search", "Подлинность", ["Инвойс или коносамент, уже предъявленные по другой партии", "Экспортная декларация страны отправления в сравнении с инвойсом",
                                     "Участники сделки по санкционным спискам"])]

slide(f"""
{title("Каждый документ сверяется с остальными и с законом")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:34px 34px 30px"><div class="row" style="align-items:center;gap:16px">{bubble(i, 56)}<div class="h3" style="font-size:24px">{h}</div></div>'
         + "".join(tick(t, OK, 20, BODY, 22) for t in lines) + '</div>' for i, h, lines in CHECK3)}
</div>
{at(120, 640, 1680, '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:28px">' + "".join(
    f'<div style="padding:0 6px">{item(i, h, t, size=52, hs=21, ls=18)}</div>' for i, h, t in [
        ("scale", "Каждое правило опирается на норму права", "Одинаковые документы всегда дают одинаковый результат."),
        ("shield-check", "Результат виден таможне", "Таможня видит результат каждой проверки и норму, на которой он основан."),
        ("refresh-cw", "Правила обновляются", "Изменения законодательства отслеживаются каждую неделю и становятся новой версией правила.")]) + '</div>')}
{at(120, 800, 1680, f'<div class="card" style="padding:28px 34px;display:flex;align-items:center;gap:20px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">{ic("circle-check", 30, OK)}'
    f'<p style="font-size:21px;color:{NAVY}">Если документ не прошёл проверку, отправитель получает его обратно с указанием, что исправить, ещё до отгрузки.</p></div>')}
""", src="research 15 (проверки по тарифу), 18 §7–9 (стоимость, происхождение, экспортная декларация), 25 (нормативная база); ядро правил платформы.")

# ================================================================================================= доказательность
P.CHAIN = [("file-plus", "Поступление", "От того, кто выдал документ"), ("hash", "Отпечаток файла", "При загрузке"),
           ("file-pen-line", "Подпись", "Каждое значимое действие"), ("link", "Журнал", "События по порядку"),
           ("blocks", "Блокчейн", "Записи фиксируются пакетами"), ("badge-check", "Проверка", "Любым лицом, по номеру или копии")]
PROOF = [("shield-check", "Таможне", "По номеру документа или полученной копии видно, кто его направил и менялся ли он с тех пор."),
         ("gavel", "Банкам и суду", "Запись показывает, кто, что и когда подписал; квалифицированная электронная подпись там, где её требует закон (63-ФЗ)."),
         ("user-check", "Всем участникам", "Контрагенты проверяются по санкционным спискам при каждом их обновлении, импортёр до начала работы.")]

slide(f"""
{title("Каждый документ и каждое действие в Sila можно проверить")}
{P.chain_strip()}
<div style="position:absolute;left:120px;top:500px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:36px 36px;height:290px;display:flex;flex-direction:column">{bubble(i, 60)}<div class="h3" style="font-size:25px;margin-top:22px">{h}</div><p class="line" style="font-size:19px;margin-top:10px">{t}</p></div>' for i, h, t in PROOF)}
</div>
{at(120, 850, 1680, f'<p style="font-size:21px;line-height:1.5;color:{BODY}">Изменить или удалить запись незаметно нельзя: каждая запись связана с предыдущими, а фиксация в публичном блокчейне защищает и от действий самой Sila. Доказательства сохраняются независимо от любой системы.</p>')}
""", src="Платформа Sila: журнал событий, пакеты Меркла и их фиксация, открытая проверка, подписи и ежедневная санкционная проверка (docs/build/STATUS.md; ADR 0009, 0011, 0013); 63-ФЗ «Об электронной подписи».")

# ================================================================================================= пока груз в пути
WITH_BEFORE = [("send", "Документы от каждого участника", "Поставщик, экспедитор и банк загружают свои документы в комплект партии; проверка при поступлении."),
               ("undo-2", "Ошибки исправляет отправитель", "Пока поставщик ещё может переделать документ."),
               ("ban", "Запреты видны до погрузки", "Товар, ввоз которого запрещён или ограничен, виден до отгрузки, а не по прибытии.")]
WITH_AT_SEA = [("shield-check", "Таможня видит партию", "Стоимость и происхождение сверены с документами от их источника."),
               ("landmark", "Банк работает с тем же комплектом", "Валютный контроль и проверка документов по аккредитиву."),
               ("file-search", "Недостающее запрашивается заранее", "Сертификат или акт инспекции приходят из страны отправления, а не когда груз уже на складе."),
               ("file-text", "Данные для декларации готовы", "Из проверенных документов, без ручного переноса со сканов.")]
WITH_ARRIVAL = [("timer", "Декларация готова", "Подаётся сразу по прибытии, документы к ней проверены."),
                ("badge-check", "Расхождения устранены заранее", "Проверенные документы: основание для автоматического выпуска.")]

slide(f"""
{title("С Sila недели в пути становятся рабочим временем")}
{journey_axis(sea_label="В пути: таможня и банк уже работают", sea_color=SEA)}
{journey_col(P.JX[0], P.JX[1] - 20, "До отгрузки", WITH_BEFORE, OK, OK_SOFT)}
{journey_col(P.JX[1] + 20, P.JX[2] - 20, "В пути", WITH_AT_SEA, SEA, "#ffffff", style=f"background:{SEA_SOFT};border:2px solid {mix(SEA, .45, SEA_SOFT)}")}
{journey_col(P.JX[2] + 20, P.JX[3], "По прибытии", WITH_ARRIVAL, OK, OK_SOFT)}
{journey_band("globe", "В Египте груз, документы по которому поданы заранее, проходит по «зелёному коридору» с немедленным выпуском. Срок выпуска сократился с 16–29 до 3–9 дней, сообщил оператор национального единого окна в WCO News.", OK, OK_SOFT)}
""", src="Рабочие места таможни и разрешительных органов в Sila; Инструкция Банка России 181-И; Египет: справочный центр CargoX ACI (note 04); WCO News 99 (2022).")

# ================================================================================================= БИЗНЕС-МОДЕЛЬ
divider("Бизнес-модель", "Обязательная подача документов, собственное декларирование и государственные контракты",
        ["Как Sila приходит к участникам", "Четыре шага плана, конкуренты и цены", "Выручка, прогноз и условия работы в России"])

# ================================================================================================= модель роста
P.FLY = [("file-check", "Представитель работает в Sila бесплатно"), ("building-complex", "Партии клиентов оформляются в Sila"),
         ("link", "Поставщики и банки подключаются по ссылке"), ("shield-check", "Таможня видит проверенные партии"),
         ("flag", "Обязательная подача: все партии")]
GTM = [("file-check", "Вход через таможенных представителей", "Импортные декларации подают представители. Рабочее место в Sila бесплатно и не требует изменений у других участников."),
       ("link", "Каждая партия приводит участников", "Поставщики, экспедиторы и банки подключаются по ссылке к партиям, в которых участвуют."),
       ("shield-check", "Таможня видит результат", "Проверенные партии до прибытия: главный довод за обязательную подачу."),
       ("file-text", "Sila декларирует сама", "Как таможенный представитель из реестра ФТС: по проверенным данным, по нижней границе цен рынка.")]

slide(f"""
{title("Представители приводят партии, а партии приводят остальных")}
{say(P.flywheel(), [(">More files<", ">Больше партий<"), (">each one leaves verified data<", ">каждая оставляет проверенные данные<")])}
{at(1100, 250, 700, "".join(f'<div style="margin-bottom:{0 if k == len(GTM) - 1 else 40}px">{item(a, b, c, size=58, hs=24, ls=19)}</div>' for k, (a, b, c) in enumerate(GTM)))}
""", src="research 05 §2, §5 (представители как канал продаж); research 09 §4.2 (распространение); ТК ЕАЭС, ст. 104 (таможенный представитель).")

# ================================================================================================= четыре шага
P.STEP_WHEN = ["2027", "2028", "2028", "2030"]
P.STEP4 = [("Ценность", "Участники работают в Sila бесплатно; пробный период с одним центром электронного декларирования ФТС.",
            "Согласие ФТС на пробный период; эксперт с опытом работы в таможне", "Ничего: бесплатно, чтобы платформу приняли быстро"),
           ("Обязательная подача", "Решение Правительства: документы к каждому импорту подаются через Sila до прибытия товаров, как через CargoX в Египте.",
            "Результаты пробного периода; прецеденты: 140-ФЗ, СПОТ, маркировка", "Плата за подачу с каждой партии, её вносит иностранный поставщик"),
           ("Sila декларирует", "Sila включается в реестр таможенных представителей и подаёт декларации сама, по проверенным данным.",
            "Включение в реестр; изменение законодательства не требуется", "Вознаграждение за декларацию вместо стороннего представителя"),
           ("Весь ЕАЭС", "Тот же порядок для всего союза: товар не обходит его через границу соседей по ЕАЭС.",
            "Решение Евразийской экономической комиссии", "Плата за подачу по импорту других стран союза")]

slide(f"""
{title("Четыре шага: от пробного периода до всего ЕАЭС")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:44px">
{say("".join(P.step_card(i, *s) for i, s in enumerate(P.STEP4)), [(">Needs<", ">Условие<"), (">Earns<", ">Доход<")])}
</div>
{"".join(at(120 + (i + 1) * 431 - 38, 196 + 285 - 14, 32, ic("arrow-right", 30, SEA, 2.2)) for i in range(3))}
{at(120, 800, 1680, f'<div style="height:64px;border-radius:14px;background:{SEA_SOFT};border:1px solid {mix(SEA, .2, SEA_SOFT)};display:flex;align-items:center;gap:14px;padding:0 26px">'
    f'{ic("landmark", 26, SEA)}<span style="font-size:20px;color:{NAVY}"><b style="font-weight:600">Параллельно, с запуска:</b> государственные ИТ-контракты на основе платформы, от ФТС до любого ведомства</span></div>')}
""", src="140-ФЗ от 07.06.2025; СПОТ: 101-ФЗ от 17.04.2026; маркировка: Постановление Правительства 577; ТК ЕАЭС, ст. 104, и Приказ ФТС 216 от 19.03.2026 (реестр таможенных представителей); Египет: CargoX ACI.")

# ================================================================================================= госконтракты
P.ROOT_BANDS = [("Через каждый импорт", "ФТС и органы, выдающие разрешительные документы", 14,
                 [(196, ["Customs", "Россельхознадзор", "Роспотребнадзор"]), (160, ["Росаккредитация", "Минпромторг", "Росздравнадзор", "и другие"])]),
                ("В собственных системах", "Что каждое ведомство ведёт помимо импорта", 22,
                 [(212, ["Лицензии и разрешения", "Проверки и лаборатории", "Реестры"]), (212, ["Электронные архивы", "Закупки", "Госуслуги"])]),
                ("Затем смежные ведомства и ЕАЭС", "Каждое ведомство приводит тех, с кем работает", 14,
                 [(150, ["Минтранс", "ФНС", "Банк России", "Минфин"]), (210, ["Минэкономразвития", "ЕЭК и страны ЕАЭС", "Далее"])])]
P.ROOT_STEPS = [("door-open", "Бесплатный вход через импорт", "Таможня и ведомства видят свои партии до прибытия, без затрат."),
                ("workflow", "Часть повседневной работы", "Сотрудники, правила и данные ведомств работают в Sila; хостинг и аудит государственного уровня."),
                ("handshake", "Присутствие до конкурса", "Sila знает процессы и людей ведомства и уже работает внутри него."),
                ("landmark", "Следующая система ведомства", "Лицензии, проверки, реестры, госуслуги: на основе того, что уже работает."),
                ("share-2", "Расширение на смежные ведомства", "Каждое ведомство приводит тех, с кем взаимодействует, в России и в ЕАЭС.")]

slide(f"""
{title("Через импорт к контрактам с каждым ведомством")}
{say(P.root_tree(), [(">Customs<", ">ФТС<")])}
{say(P.root_steps(), [(">How a root becomes a contract<", ">Как участие превращается в контракт<"), (">Each award pays to build, then to run, for years.<", ">Каждый контракт оплачивает разработку, затем сопровождение на годы.<")])}
""", src="Разрешительные документы при ввозе: ТН ВЭД ЕАЭС и решения ЕЭК; ГосЛог: Минтранс; платформа Sila (docs/build/STATUS.md).")

# ================================================================================================= конкуренты
COMP = [("send", "За обязательную подачу документов", [
            ("ФТС и ФНС: предварительная информация, пункты пропуска, СПОТ", "Государство уже получает сведения о грузе и поставке до ввоза",
             "Это сведения перевозчика и импортёра; документов от их источника не получает никто. Sila дополняет эти системы"),
            ("CargoX", "Обязательный канал документов в Египте с 2021 года, сертификация в ОАЭ в 2025 году",
             "В России не работает; у Sila уже есть все участники сделки и рабочее место таможни")]),
        ("file-text", "За декларирование", [
            ("Альта-Софт, Контур.Декларант", "Программы, в которые данные для декларации переносят со сканов",
             "Sila формирует данные из проверенных документов, без ручного ввода"),
            ("≈ 1 400 таможенных представителей", "12–26 тыс. ₽ за декларацию по открытым прайсам",
             "Sila декларирует по нижней границе рынка: документы уже проверены")])]

slide(f"""
{title("Где Sila конкурирует и почему начинает с преимуществом")}
{at(120, 188, 1680, f'<div style="display:grid;grid-template-columns:654px 1fr;gap:40px;padding:0 34px;font-size:17px;font-weight:600;color:{MUTED}"><div>Кто ещё и что у них есть</div><div>Почему Sila начинает с преимуществом</div></div>')}
{at(120, 226, 1680, "".join(f'<div style="margin-bottom:22px">{comp_card(*c)}</div>' for c in COMP)
    + f'<div style="border-radius:14px;background:{SEA_SOFT};border:1px solid {mix(SEA, .2, SEA_SOFT)};display:flex;align-items:center;gap:16px;padding:18px 26px">'
    f'{ic("link", 26, SEA)}<span style="font-size:19px;line-height:1.45;color:{NAVY}"><b style="font-weight:600">Смежные системы, а не конкуренты:</b> операторы электронного документооборота и перевозочных документов (Контур, СБИС, Такском) работают внутри России и с иностранным поставщиком не связаны; банки сохраняют собственные системы.</span></div>')}
""", src="Приказ ФТС 455 от 27.05.2026; СПОТ: ФНС, 101-ФЗ; реестр операторов электронных перевозочных документов (Минтранс); Альта-Софт и СКБ Контур (сайты компаний); CargoX (research 09 §8.3); прайсы: selsup.ru (август 2026 года); research/notes/15 §9.")

# ================================================================================================= цены
P.PRICE3 = [("Бесплатно", "Пробный период 2027 года",
             ["Для всех российских участников, включая ФТС и ведомства", "Бесплатно намеренно, чтобы платформу приняли быстро"],
             "Какие издержки сокращаются", ["Продление выпуска до 10 рабочих дней", "Доначисления после выпуска", "Исправление документов после прибытия"]),
            ("Обязательная подача", "С 2028 года",
             ["Плата за подачу документов по каждой импортной партии", "Ставка согласуется с государством, одна для всех партий"],
             "Кто платит", ["Иностранный поставщик, как в Египте", "3 000 ₽ (около 35 $): доля CargoX в Египте"]),
            ("Sila декларирует", "С 2028 года",
             ["Вознаграждение за декларацию вместо стороннего представителя", "По нижней границе открытых прайсов"],
             "Кто платит", ["Импортёр, если поручает декларирование Sila", "Сегодня: 12–26 тыс. ₽ за декларацию"])]

slide(f"""
{title("Бесплатно до обязательной подачи, затем плата с партии")}
{say(P.price_steps(), [(">Pricing power<", ">Рост выручки<")])}
""", src="Египет: CargoX, прайс и справочный центр (note 04 §4); прайсы представителей: selsup.ru (август 2026 года); сроки выпуска: ТК ЕАЭС, ст. 119.")

# ================================================================================================= Египет
EG_RU = [("Египет, морские перевозки: оплачиваемых подач в год", 425, "≈ 425 тыс.", NAVY, FAINT),
         ("Россия, все виды транспорта: импортных деклараций в год", 2400, "≈ 2,4 млн", SEA, SEA)]
eg_bars = "".join(f'<div style="margin-top:{24 if k else 30}px"><div style="font-size:19px;color:{BODY}">{lab}</div><div class="row" style="align-items:center;gap:18px;margin-top:8px">'
                  f'<div style="width:{v / 2400 * 560:.0f}px;height:46px;border-radius:10px;background:{c}"></div><span style="font-size:24px;font-weight:600;color:{tc}">{t}</span></div></div>'
                  for k, (lab, v, t, tc, c) in enumerate(EG_RU))
EG_WORKED = ["Закон обязал иностранного экспортёра подавать документы через утверждённый канал до отгрузки.",
             "Платит экспортёр, а не импортёр и не государство.",
             "Канал подключён к национальному единому окну NAFEZA: таможня видит партию до отгрузки."]

slide(f"""
{title("Египет показывает, чего стоит обязательная подача")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {stat("Окт. 2021", "Подача до отгрузки обязательна", "Морем; авиа с 1 января 2026 года", 48)}
 {stat("≈ 425 тыс.", "Оплачиваемых морских подач в год", "Оценка по отчётности CargoX", 48)}
 {stat("31–35 $", "Доля CargoX с каждой подачи", "Из 160–175 $, уплачиваемых за подачу", 48)}
 {stat("16–29 → 3–9", "Дней до выпуска", "WCO News; таможенные доходы +13%", 48)}
</div>
{at(120, 470, 980, f'<div class="card" style="padding:30px 38px;height:470px;display:flex;flex-direction:column"><div class="h3" style="font-size:25px">Египет и Россия: масштаб</div>{eg_bars}'
    f'<p style="font-size:18px;line-height:1.45;color:{NAVY};margin-top:auto;padding-top:16px;border-top:1px solid {LINE}">Импортных деклараций в России в 5,6 раза больше, чем оплачиваемых морских подач в Египте. Ставка Sila, 3 000 ₽ за партию, равна доле CargoX с одной подачи.</p></div>')}
{at(1140, 470, 660, f'<div class="card dark" style="padding:34px 38px;height:470px;display:flex;flex-direction:column"><div style="font-size:25px;font-weight:600;color:#fff">Что сработало в Египте</div>'
    + "".join(f'<p style="font-size:19px;line-height:1.45;color:#dbe7f6;margin-top:{20 if k == 0 else 14}px">{t}</p>' for k, t in enumerate(EG_WORKED))
    + f'<p style="font-size:19px;line-height:1.45;color:#fff;font-weight:500;margin-top:auto;padding-top:20px;border-top:1px solid {RULE_DARK}">В России то же вводится решением Правительства, по уже работающим прецедентам: 140-ФЗ, СПОТ, маркировка.</p></div>')}
""", src="CargoX ACI, прайс и справочный центр (note 04 §4); WCO News 99 (2022); импортные декларации России: оценка по итоговому докладу ФТС за 2025 год; прецеденты: 140-ФЗ, 101-ФЗ, Постановление Правительства 577.")

# ================================================================================================= источники выручки
STREAMS = [("Плата за подачу", "Иностранные поставщики, за каждую импортную партию", "Обязательная подача", "С 2028 года", 7.2, 7.2, "≈ 2,4 млн партий по 3 000 ₽"),
           ("Декларирование", "Импортёры, вместо стороннего представителя", "Sila декларирует", "С 2028 года", 29, 62, "Вознаграждение представителей за импортные декларации, оценка"),
           ("Подача в ЕАЭС", "Иностранные поставщики, по импорту других стран союза", "Весь ЕАЭС", "С 2030 года", None, None, "Не в прогнозе: по решению ЕЭК"),
           ("Госконтракты", "ФТС, разрешительные органы, ЕАЭС", "Параллельно", "С запуска", None, None, "Не прогнозируется: цена по каждому контракту")]


def money(lo, hi):
    f = lambda v: f"{v:g}".replace(".", ",")
    return f"{f(lo)}–{f(hi)} млрд ₽" if hi != lo else f"{f(lo)} млрд ₽"


def stream_rows(x0=120, y0=232, step=104, name_w=700, step_w=330, bar_w=360, vmax=62):
    head = (f'<div style="display:grid;grid-template-columns:{name_w}px {step_w}px 1fr;gap:40px;font-size:17px;font-weight:600;color:{MUTED};padding-bottom:12px;border-bottom:2px solid {LINE}">'
            f'<div>Источник и плательщик</div><div>Открывается шагом</div><div>Объём рынка в год</div></div>')
    out, scale = [at(x0, y0, 1680, head)], bar_w / vmax
    for k, (name, who, stp, when, lo, hi, note) in enumerate(STREAMS):
        y = y0 + 52 + k * step
        if lo is None:
            worth = f'<div style="font-size:20px;font-weight:600;color:{NAVY}">{note}</div>'
        else:
            ext = f'<div style="width:{(hi - lo) * scale:.0f}px;height:34px;background:{mix(SEA, .35)};border-radius:0 10px 10px 0"></div>' if hi > lo else ""
            worth = (f'<div class="row" style="align-items:center;gap:0"><div style="width:{max(lo * scale, 8):.0f}px;height:34px;background:{SEA};border-radius:{"10px 0 0 10px" if hi > lo else "10px"}"></div>{ext}'
                     f'<span style="font-size:21px;font-weight:600;color:{NAVY};margin-left:16px;white-space:nowrap">{money(lo, hi)}</span></div>'
                     f'<div style="font-size:16px;color:{MUTED};margin-top:4px">{note}</div>')
        out.append(at(x0, y, 1680, f'<div style="display:grid;grid-template-columns:{name_w}px {step_w}px 1fr;gap:40px;align-items:center;height:{step}px;border-bottom:1px solid {LINE}">'
                                   f'<div><div style="font-size:22px;font-weight:600;color:{NAVY}">{name}</div><p style="font-size:18px;line-height:1.4;color:{BODY};margin-top:4px">{who}</p></div>'
                                   f'<div><div style="font-size:20px;font-weight:600;color:{NAVY}">{stp}</div><div style="font-size:17px;color:{SEA};font-weight:500;margin-top:2px">{when}</div></div>'
                                   f'<div>{worth}</div></div>'))
    return "".join(out)


slide(f"""
{title("Четыре источника выручки, каждый открывается шагом плана")}
{stream_rows()}
{at(120, 726, 1680, f'<div style="border-radius:14px;background:#fff;border:1px solid {CARD_LINE};display:flex;align-items:center;gap:16px;padding:18px 26px">'
    f'{ic("users", 26, SEA)}<span style="font-size:19px;line-height:1.45;color:{NAVY}"><b style="font-weight:600">Для российских участников бесплатно:</b> импортёры, представители, банки, ФТС и ведомства не платят за работу в Sila. За декларирование платит импортёр, если поручает его Sila.</span></div>')}
{at(120, 828, 1680, f'<div class="card" style="padding:22px 30px;display:flex;align-items:center;gap:22px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">{bubble("ban", 50, SEA, "#fff")}'
    f'<div><div style="font-size:21px;font-weight:600;color:{NAVY}">Что Sila не взимает</div><p style="font-size:18px;line-height:1.45;color:{BODY};margin-top:4px">Хранение, портовые и терминальные сборы, демередж и таможенные платежи остаются за складами, терминалами, линиями и государством. Sila работает с их документами, но не берёт этих денег.</p></div></div>')}
""", src="Импортные декларации: ≈ 2,4 млн в год (оценка по докладу ФТС за 2025 год); доля CargoX в Египте: 31–35 $ с подачи (note 04 §4); прайсы представителей 12–26 тыс. ₽ (selsup.ru, август 2026 года); модель: research/models/russia-financials/plan.py.")

# ================================================================================================= прогноз выручки
YEARS = list(range(2027, 2036))
# research/models/russia-financials/plan.py prints these (RUB bn, 2026 prices, revenue only)
PLAN = [("Плата за подачу", "Обязательна с 2028 года; 95% импорта с 2029", "#5481c2", [0.00, 5.76, 6.84, 6.84, 6.84, 6.84, 6.84, 6.84, 6.84], 53.6),
        ("Декларирование", "С 2028 года; 8% импортных деклараций к 2035", SEA, [0.00, 0.14, 0.43, 0.86, 1.15, 1.44, 1.73, 2.02, 2.30], 10.1)]
PLAN_TOTAL = [0.00, 5.90, 7.27, 7.70, 7.99, 8.28, 8.57, 8.86, 9.14]
OTHERS = [("Обязательная подача с 2030 года", "Те же шаги на два года позже", 9.14, 50.0),
          ("Без обязательного порядка", "Поставщики подают через Sila по желанию", 2.88, 12.7),
          ("Только декларирование", "Без решений государства", 2.30, 10.1)]
f2 = lambda v, d=2: f"{v:.{d}f}".replace(".", ",")


def stacked(x0=210, y0=236, w=820, h=560, vmax=10, step=2):
    out = []
    for k in range(int(vmax / step) + 1):
        v = k * step
        y = y0 + h - v / vmax * h
        out.append(f'<line x1="{x0}" y1="{y:.0f}" x2="{x0 + w}" y2="{y:.0f}" stroke="{LINE}" stroke-width="1"/>')
        out.append(f'<text x="{x0 - 16}" y="{y + 6:.0f}" text-anchor="end" font-family="Inter" font-size="17" fill="{MUTED}">{v:g}</text>')
    slot = w / len(YEARS); bw = slot * 0.62
    for i, yr in enumerate(YEARS):
        cx = x0 + slot * (i + .5)
        out.append(f'<text x="{cx:.0f}" y="{y0 + h + 32}" text-anchor="middle" font-family="Inter" font-size="17" fill="{MUTED}">{yr}</text>')
        base = y0 + h
        segs = [(c, vals[i]) for _, _, c, vals, _ in PLAN if vals[i] > 0]
        for k, (c, v) in enumerate(segs):
            hh = v / vmax * h
            top = k == len(segs) - 1
            gap = 2 if k else 0
            y = base - hh
            r = 4 if top else 0
            out.append(f'<path d="M{cx - bw / 2:.1f} {base - gap:.1f} V{y + r:.1f} Q{cx - bw / 2:.1f} {y:.1f} {cx - bw / 2 + r:.1f} {y:.1f} H{cx + bw / 2 - r:.1f} Q{cx + bw / 2:.1f} {y:.1f} {cx + bw / 2:.1f} {y + r:.1f} V{base - gap:.1f} Z" fill="{c}"/>')
            base = y
        if yr in (2028, 2030, 2033, 2035):
            out.append(f'<text x="{cx:.0f}" y="{base - 12:.0f}" text-anchor="middle" font-family="Inter" font-size="19" font-weight="600" fill="{NAVY}">{f2(PLAN_TOTAL[i], 1)}</text>')
    out.append(f'<text x="{x0 - 16}" y="{y0 - 26}" font-family="Inter" font-size="18" fill="{MUTED}" text-anchor="start">План, млрд ₽ в год</text>')
    return svg("".join(out))


def plan_legend(x=1110, y=196, w=690):
    rows = "".join(f'<div style="display:grid;grid-template-columns:22px 1fr auto;gap:14px;align-items:center;padding:11px 0;border-top:1px solid {LINE}">'
                   f'<div style="width:18px;height:18px;border-radius:4px;background:{c}"></div>'
                   f'<div><div style="font-size:19px;font-weight:600;color:{NAVY}">{n}</div><div style="font-size:15px;color:{MUTED}">{when}</div></div>'
                   f'<div style="text-align:right;font-size:15px;color:{MUTED}">2035: <b style="font-size:19px;color:{NAVY};font-weight:600">{f2(vals[-1])} млрд ₽</b><br>{f2(tot, 1)} за 2027–2035</div></div>'
                   for n, when, c, vals, tot in reversed(PLAN))
    card1 = (f'<div class="card" style="padding:20px 26px"><div class="row" style="justify-content:space-between;align-items:baseline"><div class="h3" style="font-size:21px">План</div>'
             f'<div style="font-size:15px;color:{MUTED}">2035: <b style="font-size:21px;color:{NAVY};font-weight:600">{f2(PLAN_TOTAL[-1])} млрд ₽</b> · {f2(sum(t for *_, t in PLAN), 1)} за 2027–2035</div></div>'
             f'<div style="margin-top:10px">{rows}</div></div>')
    others = "".join(f'<div style="display:grid;grid-template-columns:1fr auto;gap:12px;align-items:baseline;padding:8px 0;border-top:1px solid {LINE}">'
                     f'<div><span style="font-size:17px;font-weight:600;color:{NAVY}">{n}</span> <span style="font-size:15px;color:{MUTED}">{t}</span></div>'
                     f'<div style="text-align:right;font-size:15px;color:{MUTED};white-space:nowrap"><b style="font-size:16px;color:{NAVY};font-weight:600">{f2(v)} млрд ₽</b> · {f2(tot, 1)}</div></div>' for n, t, v, tot in OTHERS)
    card2 = f'<div class="card" style="padding:16px 26px;margin-top:14px"><div style="font-size:17px;font-weight:600;color:{MUTED};padding-bottom:6px">Другие сценарии: 2035 · 2027–2035</div>{others}</div>'
    return at(x, y, w, card1 + card2)


slide(f"""
{title("Прогноз выручки: около 9 млрд ₽ в год к 2035 году")}
{stacked()}
{plan_legend()}
{at(120, 900, 1680, f'<p style="font-size:16px;line-height:1.5;color:{BODY}">Выручка до расходов, в ценах 2026 года, при объёме импорта на уровне 2025 года (≈ 2,4 млн импортных деклараций). <b style="color:{NAVY};font-weight:600">Пробный период 2027 года</b> без оплаты. <b style="color:{NAVY};font-weight:600">Плата за подачу:</b> 3 000 ₽ с партии, платит иностранный поставщик; 80% импортных деклараций в 2028 году, 95% далее. <b style="color:{NAVY};font-weight:600">Декларирование:</b> 12 000 ₽ за декларацию, от 0,5% импортных деклараций в 2028 году до 8% в 2035 году. <b style="color:{NAVY};font-weight:600">Не включены:</b> ЕАЭС, банки и госконтракты.</p>')}
""", src="Модель: research/models/russia-financials/plan.py; объёмы и цены: research/notes/15_ext_russia_market.md. Декларирование не зависит от решений государства и остаётся в любом сценарии.")

# ================================================================================================= условия работы
TERMS = [("building-complex", "Российская компания", "Работа в России ведётся через российское юрлицо; оператором обязательной подачи оно становится по соглашению с государством, как оператор системы маркировки."),
         ("server", "Данные в России", "Персональные данные граждан России хранятся в базах данных на территории России (152-ФЗ, ст. 18, ч. 5); платформа размещается у российского облачного провайдера."),
         ("file-pen-line", "Квалифицированная подпись", "Юридически значимые документы подписываются квалифицированной электронной подписью (63-ФЗ); собственная подпись Sila действует наряду с ней."),
         ("shield-check", "Критическая инфраструктура", "Таможня и банки относятся к критической информационной инфраструктуре (325-ФЗ, с 1 марта 2026 года); Sila как их поставщик выполняет эти требования."),
         ("scale", "Санкционная оценка", "До выхода на рынок Sila, кувейтская компания, получает юридическое заключение о рисках санкций США и ЕС, включая вторичные."),
         ("users", "Русский язык", "Интерфейс, правила, уведомления и документы на русском языке, в терминах ТК ЕАЭС и ФТС.")]

slide(f"""
{title("Sila работает в России как российская компания")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
{"".join(f'<div class="card" style="padding:30px 32px;height:330px;display:flex;flex-direction:column">{bubble(i, 56)}<div class="h3" style="font-size:23px;margin-top:20px">{h}</div><p style="font-size:18px;line-height:1.45;color:{BODY};margin-top:10px">{t}</p></div>' for i, h, t in TERMS)}
</div>
""", src="152-ФЗ «О персональных данных»; 63-ФЗ «Об электронной подписи»; 325-ФЗ от 31.07.2025 (КИИ); маркировка: Постановление Правительства 577 от 08.05.2019; ограничения США на ИТ-услуги для России с 12.09.2024 (OFAC; b1.ru).")

# ================================================================================================= дорожная карта
P.COLS = ["Первые месяцы", "2027", "2028–2029", "2030"]
P.TRACKS = [("users", "Участники сделки", ["Закрытые испытания с одним таможенным представителем и его клиентом", "Партии клиентов представителей в Sila, бесплатно",
                                           "Все импортные партии через Sila; Sila декларирует сама", "Партии с проверенным комплектом выпускаются автоматически"]),
            ("shield-check", "ФТС и ведомства", ["Эксперт с опытом работы в таможне проверяет правила", "Пробный период в одном центре; решение Правительства об обязательной подаче",
                                                 "Обязательная подача для всего импорта, с 2028 года", "Тот же порядок для всего ЕАЭС, по решению ЕЭК"]),
            ("landmark", "Государственные контракты", ["Перечень доступных контрактов и заказчиков", "Соглашение с государством об операторе обязательной подачи",
                                                       "Первые контракты с ФТС и ведомствами", "Цифровые транспортные коридоры ЕАЭС"]),
            ("blocks", "Продукт", ["Российское юрлицо, хостинг в России, квалифицированная подпись, русский интерфейс", "ТН ВЭД, нормы ЕАЭС и ФТС в правилах проверки",
                                   "Подача для всего импорта: любой транспорт, любая страна", "Сквозной процесс от документа поставщика до выпуска"])]

slide(f"""
{title("Дорожная карта: от пробного периода до всего ЕАЭС")}
{P.roadmap()}
""", src="")

# ================================================================================================= render
def html(title="Бизнес-план Sila для России"):
    out = []
    for i, (body, src, hero) in enumerate(SLIDES, 1):
        back = (f'<div class="hero" style="background:radial-gradient(140% 120% at 0% 0%, {mix("#ffffff", .1, NAVY)} 0%, {NAVY} 55%)"></div>' if hero == "dark"
                else f'<img class="hero" src="{IMG}/{hero}" alt="">' if hero else "")
        foot = "" if hero else f'<div class="foot"><span>{"Источник: " + src if src else ""}</span><span style="flex:none">{i}</span></div>'
        out.append(f'<section class="slide">{back}{body}{foot}</section>')
    return (f'<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>{title}</title>'
            f"<style>{CSS}</style></head><body>" + "\n".join(out) + f"<script>{P.TYPESET}</script></body></html>")


if __name__ == "__main__":
    with open(os.path.join(HERE, "plan-ru.html"), "w", encoding="utf-8") as f:
        f.write(html())
    print(len(SLIDES), "slides")
