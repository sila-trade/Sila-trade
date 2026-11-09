"""Бизнес-план Sila для России: the business plan rebuilt for the Russian market, written in Russian.

Not a translation of build_plan.py. Kuwait's path (a customs instruction makes Sila the mandatory pre-arrival system, Sila
declares, then builds the customs system GCS runs until 2030) has no Russian counterpart, so the plan, the figures and the
strategy are Russia's own: FCS's strategy to 2030 (every customs operation automated), the accredited operators through
which transport documents have gone since 1 Sep 2026 (ГИС ЭПД) as the precedent for the documents behind a declaration,
and Sila as a customs representative in FCS's register. The words follow Russian practice and its terms (досье поставки,
электронный архив декларанта, СУР, таможенный контроль после выпуска, уполномоченный банк, ЦЭД), not the English deck's.

The middle of the deck is for the state, after the government deck (build_gov.py): what each body gains, the officer's
workstation, the payments at risk found before release, the FCS strategy, results elsewhere and a pilot in one ЦЭД.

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
              f'<p style="margin-top:30px;font-size:36px;line-height:1.3;font-weight:500;color:{NAVY}">Цифровая платформа для внешнеторговых поставок и таможенного оформления</p>'
              f'<p style="margin-top:14px;font-size:27px;line-height:1.45;color:{INK};max-width:960px">Импортёр, иностранный поставщик, таможенный представитель, банк и таможня работают с одним комплектом проверенных документов.</p>')
slide(f"""
{at(120, 64, 1180, COVER_TEXT)}
""", hero="cover-film.jpg")

# ================================================================================================= 2 резюме
EXEC = [
    ("Sila: цифровая платформа для внешнеторговых поставок и таможенного оформления.", "Импортёр, иностранный поставщик, экспедитор, морской агент, таможенный представитель, банк и таможня работают с одним досье поставки. Каждый документ поступает от того, кто его выдал, автоматически сверяется с другими документами и с требованиями законодательства и доступен всем, кому он нужен."),
    ("Проблема.", "Импорт России в 2025 году составил 279 млрд $. Документы к декларациям передаются копиями по почте и в мессенджерах. Декларирование автоматизировано, но достоверность документов таможня проверяет уже после выпуска: доначисления, запросы оригиналов, фиктивные инвойсы."),
    ("Продукт готов:", "от регистрации компании до данных для декларации. Для участников в России он бесплатен, это обеспечивает быстрое распространение. Sila зарабатывает как аккредитованный оператор документов внешней торговли и как таможенный представитель."),
    ("План.", "С 1 сентября 2026 года перевозочные документы оформляются только через аккредитованных операторов ГИС ЭПД. Sila предлагает тот же порядок для документов к импортной декларации к 2029 году, с приоритетом таких поставок при автоматическом выпуске, что прямо отвечает Стратегии ФТС до 2030 года. С 2028 года Sila подаёт декларации сама, как таможенный представитель."),
]

PATH = [("Бесплатный доступ", "Для всех участников в России, с запуска"),
        ("Оператор, 2027–2028", "Аккредитация оператора электронных документов"),
        ("Декларирование, 2028", "Sila подаёт ДТ как таможенный представитель"),
        ("ЭДО ВЭД, 2029", "Документы к декларации через операторов")]


def path_strip(x, y, w, h=118):
    P.PATH = PATH
    return say(P.path_strip(x, y, w, h), [("In parallel, from launch:", "Параллельно, с запуска:"),
                                          ("government technology contracts, from customs to any government system", "государственные ИТ-контракты: ФТС, разрешительные органы, ГосЛог, цифровые транспортные коридоры ЕАЭС")])


slide(f"""
{title("Резюме")}
{at(120, 192, 880, '<div class="txt">' + "".join(f'<p style="font-size:19.5px;margin-bottom:16px"><b>{h}</b> {t}</p>' for h, t in EXEC) + '</div>')}
<div style="position:absolute;left:1060px;top:196px;width:740px;height:510px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:22px">
 {tile("279 млрд $", "импорт России в 2025 году; документы к нему передаются копиями")}
 {tile("≈ 2,4 млн", "импортных деклараций в год; автоматически выпускается 28%")}
 {tile("До прибытия", "таможня и банк видят проверенные документы, пока товар в пути", SEA)}
 {tile("≈ 1,4 млрд ₽", "выручки в год к 2030 году по плану, около 3,1 млрд ₽ к 2035 году")}
</div>
{path_strip(120, 780, 1680)}
""", src="Импорт: ФТС, итоги 2025 года. Декларации: итоговый доклад ФТС за 2025 год (3,88 млн ДТ; 86,4% зарегистрированы и 27,9% выпущены автоматически), доля импорта оценочная. ГИС ЭПД: 140-ФЗ от 07.06.2025, Минтранс. Выручка: модель плана (слайд 27).")

# ================================================================================================= 3 рынок
AUTO = [("Автоматическая регистрация ДТ", 86.4, SEA), ("Автоматический выпуск", 27.9, "#5b86c4"), ("Цель Стратегии ФТС: автоматизация операций к 2030 году", 100, NAVY)]
auto_bars = "".join(f'<div style="margin-top:{20 if k else 26}px"><div style="font-size:18px;color:{BODY}">{n}</div><div class="row" style="align-items:center;gap:16px;margin-top:8px">'
                    f'<div style="width:{v / 100 * 620:.0f}px;height:40px;border-radius:10px;background:{c}"></div><span style="font-size:24px;font-weight:600;color:{c}">{str(v).replace(".", ",").replace(",0", "")}%</span></div></div>'
                    for k, (n, v, c) in enumerate(AUTO))
WHO = [("file-check", "≈ 681", "действующий таможенный представитель (1 437 записей в реестре ФТС)"),
       ("server", "16", "центров электронного декларирования ФТС"),
       ("send", "14", "аккредитованных операторов ГИС ЭПД (июль 2026 года)"),
       ("globe", "39%", "импорта приходится на Китай")]

slide(f"""
{title("Импорт России: 279 млрд $ и около 2,4 млн деклараций в год")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {stat("279 млрд $", "Импорт, 2025", "Экспорт 418 млрд $, оборот 697 млрд $")}
 {stat("≈ 2,4 млн", "Импортных ДТ в год", "Оценка: 3,88 млн ДТ за 2025 год, доля импорта около 63%")}
 {stat("5,35 млн", "TEU через порты, 2025", "Контейнерооборот, −4,9% к 2024 году")}
 {stat("5,91 трлн ₽", "Таможенные платежи, 2025", "Перечислено в федеральный бюджет")}
</div>
{at(120, 452, 1000, f'<div class="card" style="padding:34px 36px;height:452px;display:flex;flex-direction:column"><div class="h3">Декларирование автоматизировано, проверка документов нет</div>'
    f'<p class="small" style="margin-top:4px">Доля деклараций на товары, 2025 год</p>{auto_bars}'
    f'<div style="margin-top:auto">{tick("Выпуск решается по заявленным сведениям; копии документов с первоисточником не сверяются.", SEA, 19, BODY, 0)}</div></div>')}
{at(1160, 452, 640, f'<div class="card" style="padding:34px 36px;height:452px;display:flex;flex-direction:column;justify-content:space-between"><div class="h3">Участники рынка</div>'
    + "".join(f'<div class="row" style="align-items:center;gap:18px">{bubble(i, 52)}<div><span style="font-size:24px;font-weight:600;color:{NAVY}">{a}</span> <span style="font-size:18px;color:{BODY}">{b}</span></div></div>' for i, a, b in WHO)
    + '</div>')}
""", src="ФТС: итоги внешней торговли и итоговый доклад за 2025 год; 5,911 трлн ₽ (коллегия ФТС, январь 2026 года); порты: ГК «Дело», итоги 2025 года; реестр: копия ФТС от 02.10.2026 (Альта-Софт), selsup.ru (19.08.2026); ЦЭД: Приказ Минфина 45н; ГИС ЭПД: Минтранс; Китай: Институт Гайдара, 2026, №3.")

# ================================================================================================= 4 как устроено сегодня
P.JX = [120, 660, 1260, 1800]
AXIS_RU = [(">Order<", ">Заказ<"), (">Departure<", ">Отгрузка<"), (">Arrival<", ">Прибытие<"), (">Release<", ">Выпуск<")]


def journey_axis(sea_label="В пути: недели", sea_color=FAINT):
    return say(P.journey_axis(sea_label=sea_label, sea_color=sea_color), AXIS_RU)


TODAY_BEFORE = [("mail", "Копии по почте и в мессенджерах", "Поставщик, экспедитор и банк присылают каждый свою часть; полного комплекта нет ни у кого."),
                ("scan-line", "Документы не сверяются", "Ни между собой, ни с требованиями, ни у выдавшей стороны: поддельный сертификат не отличить от подлинного.")]
TODAY_AFTER = [("pen-tool", "ДТ заполняется по копиям", "Представитель переносит данные со сканов и загружает их в электронный архив декларанта."),
               ("landmark", "Банк запрашивает тот же комплект", "Для валютного контроля: контракт, инвойсы, транспортные документы, ДТ."),
               ("file-x", "Проверка после выпуска", "Корректировка таможенной стоимости, доначисления, запросы оригиналов.")]
AT_SEA_EMPTY = (f'<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 34px">'
                f'{bubble("hourglass", 84, BAD, BAD_SOFT)}'
                f'<div style="font-size:24px;font-weight:600;color:{NAVY};margin-top:26px">Таможня получает сведения, а не документы</div>'
                f'<p style="font-size:19px;line-height:1.45;color:{BODY};margin-top:12px">Предварительная информация содержит сведения о товаре и транспорте. Соответствие инвойса контракту и подлинность сертификата до прибытия никто не проверяет.</p></div>')

slide(f"""
{title("Сегодня документы к декларации проверяются после выпуска товара")}
{journey_axis()}
{journey_col(P.JX[0], P.JX[1] - 20, "До отгрузки", TODAY_BEFORE, BAD, BAD_SOFT)}
{at(P.JX[1] + 20, 268, P.JX[2] - P.JX[1] - 40, f'<div style="height:560px;border-radius:20px;border:2px dashed {mix(BAD, .35)};background:{mix("#ffffff", .55)}">{AT_SEA_EMPTY}</div>')}
{journey_col(P.JX[2] + 20, P.JX[3], "После прибытия", TODAY_AFTER, BAD, BAD_SOFT)}
{journey_band("hourglass", "Расхождения выявляются, когда исправить их дороже всего: только во II квартале 2025 года по результатам проверок доначислено 9,3 млрд ₽.", BAD, BAD_SOFT)}
""", src="ТК ЕАЭС (предварительное информирование по всем видам транспорта с 2018 года; таможенный контроль после выпуска, гл. 50); электронный архив декларанта ФТС; Инструкция Банка России 181-И; ФТС о доначислениях (II квартал 2025 года).")

# ================================================================================================= 5 издержки
TRADER = [("12–26 тыс. ₽", "Декларирование одной ДТ у таможенного представителя (открытые прайсы, август 2026 года)"),
          ("4–9%", "Вознаграждение представителя сверх таможенных платежей в части предложений"),
          ("≈ 20%", "Импортных деклараций, по оценке рынка, подаётся через «серых» брокеров вне реестра; ответственность несёт импортёр"),
          ("¼", "Платежей в Китай, по оценке импортёров, проходила напрямую в 2024 году; остальные через посредников, с отказами и возвратами")]
STATE = [("5,91 трлн ₽", "Таможенных платежей за 2025 год начислено по копиям документов, не сверенным с первоисточником"),
         ("до 300 млрд ₽", "Дополнительных поступлений за пять лет от пресечения схем с фиктивными инвойсами, по оценке главы ФТС"),
         ("24,3 млрд ₽", "Выведено за рубеж в 2025 году, в основном через авансы по импорту без фактического ввоза товара"),
         ("9,3 млрд ₽", "Доначислено по результатам проверок только во II квартале 2025 года")]


def cost_rows(rows):
    return "".join(f'<div style="display:grid;grid-template-columns:250px 1fr;gap:24px;align-items:center;padding:14px 0;border-top:1px solid {LINE}"><div class="num" style="font-size:34px;color:{BAD}">{a}</div><p style="font-size:18.5px;line-height:1.45;color:{BODY}">{b}</p></div>' for a, b in rows)


slide(f"""
{title("Бумажный документооборот обходится бизнесу и бюджету")}
<div style="position:absolute;left:120px;top:196px;width:1680px;height:770px;display:grid;grid-template-columns:1fr 1fr;gap:40px">
 <div class="card" style="padding:36px 40px;display:flex;flex-direction:column">
  <div class="row" style="align-items:center;gap:16px">{bubble("banknote", 56, BAD, BAD_SOFT)}<div class="h3" style="font-size:26px">Издержки бизнеса</div></div>
  <div style="margin-top:12px;flex:1;display:flex;flex-direction:column;justify-content:space-around">{cost_rows(TRADER)}</div>
  <p style="font-size:19px;line-height:1.45;color:{NAVY};font-weight:500;padding-top:18px;border-top:1px solid {LINE}">Банк, таможенный представитель и таможня запрашивают один и тот же комплект документов, каждый отдельно.</p>
 </div>
 <div class="card" style="padding:36px 40px;display:flex;flex-direction:column">
  <div class="row" style="align-items:center;gap:16px">{bubble("landmark", 56, BAD, BAD_SOFT)}<div class="h3" style="font-size:26px">Потери государства</div></div>
  <div style="margin-top:12px;flex:1;display:flex;flex-direction:column;justify-content:space-around">{cost_rows(STATE)}</div>
  <p style="font-size:19px;line-height:1.45;color:{NAVY};font-weight:500;padding-top:18px;border-top:1px solid {LINE}">Ничего из этого не проверяется до прибытия товара.</p>
 </div>
</div>
""", src="Прайсы представителей: selsup.ru (август 2026 года); «серые» брокеры: ФТС, tks.ru (05.08.2026); платежи в Китай: The Moscow Times (03.06.2024); таможенные платежи и доначисления: ФТС; фиктивные инвойсы: В. Пикалев (pravo.ru, август 2025 года); вывод средств: Банк России, обзор за 2025 год.")

# ================================================================================================= 6 повестка
P.EVENTS = [("2020 → 2030", "Стратегия ФТС: 100% автоматизированных таможенных операций к 2030 году; поправки от 7 сентября 2026 года", "Документы от первоисточника, проверенные до прибытия: основание для автоматического выпуска"),
            ("Август 2025", "ФТС: схемы с фиктивными инвойсами обходятся бюджету до 300 млрд ₽ за пять лет; разрабатываются цифровые инструменты контроля", "Сверка инвойса с контрактом, проформой, экспортной декларацией и ценами импорта"),
            ("1 дек. 2025", "Декларации распределяются между ЦЭД автоматически, без участия инспекторов", "Проверенное досье одинаково доступно любому ЦЭД"),
            ("1 апр. 2026", "Обязательное предварительное уведомление о ввозе из ЕАЭС автотранспортом; другие виды транспорта не ранее 2027 года", "Та же проверка для любого вида транспорта и любой страны, до прибытия"),
            ("1 сен. 2026", "Перевозочные документы оформляются только в электронном виде, через аккредитованных операторов ГИС ЭПД", "Sila как оператор для остальных документов поставки"),
            ("Сегодня", "Нет механизма, который проверяет документы внешней торговли у первоисточника до прибытия товара", "Sila закрывает этот пробел: одно досье на поставку, каждый документ от первоисточника и проверен")]


def event_rows():
    return say(P.event_rows(), [("<div>When</div>", "<div>Когда</div>"), ("<div>What is happening</div>", "<div>Что происходит</div>"),
                                ("<div>What Sila builds for it</div>", "<div>Что даёт Sila</div>")])


slide(f"""
{title("Государственная повестка совпадает с тем, что строит Sila")}
{event_rows()}
""", src="Распоряжения Правительства 1388-р (23.05.2020) и 2401-р (07.09.2026); В. Пикалев (pravo.ru, август 2025 года); Приказы Минфина 45н и 19н; уведомление о ввозе из ЕАЭС (forbes.kz); 140-ФЗ от 07.06.2025, Минтранс.")

# ================================================================================================= 7 платформа
P.HUB8 = [("building-complex", "Импортёры"), ("package", "Иностранные поставщики"), ("ship", "Экспедиторы и перевозчики"), ("anchor", "Морские агенты"),
          ("landmark", "Уполномоченные банки"), ("flask-conical", "Разрешительные органы"), ("shield-check", "Таможня"), ("file-check", "Таможенные представители")]
FACTS = [("file-check", "Одно досье на поставку", "Все участники работают с одним комплектом документов; каждый видит то, что относится к его роли."),
         ("badge-check", "Документ от первоисточника", "Поставщик, перевозчик и банк загружают свои документы сами; проверка запускается при поступлении."),
         ("shield-check", "Таможня до прибытия", "Проверенное досье доступно таможне, пока товар в пути; решения принимаются в ЕАИС ФТС."),
         ("globe", "Любой транспорт и страна", "Морем, авиа, автомобильным и железнодорожным транспортом, из любой страны; без доработки систем."),
         ("banknote", "Любые условия расчётов", "Предоплата, отсрочка платежа, инкассо, аккредитив; банк подключается, когда участвует в сделке.")]

slide(f"""
{title("Sila объединяет всех участников поставки на одной платформе")}
{say(P.hub8(), [('>one platform<', '>единая платформа<')])}
{at(1120, 214, 680, "".join(f'<div style="margin-bottom:{0 if i == len(FACTS) - 1 else 34}px">{item(a, b, c, size=58, hs=24, ls=19.5)}</div>' for i, (a, b, c) in enumerate(FACTS)))}
""", src="Платформа Sila в эксплуатации, октябрь 2026 года: сквозные поставки морем (аккредитив и инкассо), авиа и автотранспортом (research 07, 22; docs/build/STATUS.md).")

# ================================================================================================= 8 проверки
CHECK3 = [("copy", "Согласованность документов", ["Вес, количество мест и стоимость в инвойсе, упаковочном листе и транспортном документе",
                                                    "Стороны, порты и даты в документах и в досье", "Сумма, сроки и комплект документов по условиям аккредитива"]),
          ("book-open", "Соответствие требованиям", ["Код ТН ВЭД, ставки платежей, запреты и разрешительные документы по каждой позиции",
                                                     "Страна происхождения и обоснованность тарифных преференций", "Стоимость в сравнении с ценами импорта таких же товаров"]),
          ("search", "Подлинность", ["Номера инвойсов, уже использованные в других поставках", "Экспортная декларация страны отправления против инвойса",
                                     "Участники сделки по санкционным спискам и реестрам"])]

slide(f"""
{title("Три уровня проверки каждого документа")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:34px 34px 30px"><div class="row" style="align-items:center;gap:16px">{bubble(i, 56)}<div class="h3" style="font-size:24px">{h}</div></div>'
         + "".join(tick(t, OK, 20, BODY, 22) for t in lines) + '</div>' for i, h, lines in CHECK3)}
</div>
{at(120, 640, 1680, '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:28px">' + "".join(
    f'<div style="padding:0 6px">{item(i, h, t, size=52, hs=21, ls=18)}</div>' for i, h, t in [
        ("scale", "Правила на основе норм права", "Каждое правило ссылается на норму; одинаковые документы всегда дают одинаковый результат."),
        ("shield-check", "Результат виден таможне", "Таможня видит результат каждой проверки и норму, на которой она основана."),
        ("refresh-cw", "Актуальность правил", "Источники права отслеживаются еженедельно; изменение нормы становится новой версией правила.")]) + '</div>')}
{at(120, 800, 1680, f'<div class="card" style="padding:28px 34px;display:flex;align-items:center;gap:20px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">{ic("circle-check", 30, OK)}'
    f'<p style="font-size:21px;color:{NAVY}">Если проверка не пройдена, документ возвращается отправителю с указанием, что исправить, пока товар ещё не отгружен.</p></div>')}
""", src="research 15 (проверки по тарифу), 18 §7–9 (стоимость, происхождение, экспортная декларация), 25 (нормативная база); ядро правил платформы.")

# ================================================================================================= 9 доказательность
P.CHAIN = [("file-plus", "Поступление", "От первоисточника"), ("hash", "Хеш", "При загрузке"),
           ("file-pen-line", "Подпись", "Каждое значимое действие"), ("link", "Журнал", "События по порядку"),
           ("blocks", "Фиксация", "Пакетами в публичном блокчейне"), ("badge-check", "Проверка", "Любым лицом, по номеру или копии")]
PROOF = [("shield-check", "Для таможни", "Подлинность документа по номеру или полученной копии: кто его направил и изменялся ли он с тех пор."),
         ("gavel", "Для банков и судов", "Кто, что и когда подписал, подтверждается самой записью; квалифицированная подпись по 63-ФЗ там, где её требует закон."),
         ("user-check", "Для всех участников", "Проверка контрагентов по санкционным спискам при каждом их обновлении; импортёр проверяется до начала работы.")]

slide(f"""
{title("Каждый документ и каждое действие в Sila юридически доказуемы")}
{P.chain_strip()}
<div style="position:absolute;left:120px;top:500px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:36px 36px;height:290px;display:flex;flex-direction:column">{bubble(i, 60)}<div class="h3" style="font-size:25px;margin-top:22px">{h}</div><p class="line" style="font-size:19px;margin-top:10px">{t}</p></div>' for i, h, t in PROOF)}
</div>
{at(120, 850, 1680, f'<p style="font-size:21px;line-height:1.5;color:{BODY}">Изменение или удаление записи сразу видно: каждая запись связана с предыдущими, а после фиксации в публичном блокчейне это защищает и от действий самой Sila. Доказательства сохраняются независимо от любой системы.</p>')}
""", src="Платформа Sila: журнал событий, пакеты Меркла и их фиксация, открытая проверка, подписи и ежедневная санкционная проверка (docs/build/STATUS.md; ADR 0009, 0011, 0013); 63-ФЗ «Об электронной подписи».")

# ================================================================================================= 10 пока товар в пути
WITH_BEFORE = [("send", "Документы от каждого участника", "Поставщик, экспедитор и банк загружают свои документы в одно досье; проверка при поступлении."),
               ("undo-2", "Ошибки исправляет отправитель", "Пока поставщик ещё может переделать документ."),
               ("ban", "Запреты видны до погрузки", "Товар, ввоз которого запрещён или ограничен, виден до отгрузки, а не по прибытии.")]
WITH_AT_SEA = [("shield-check", "Таможня видит досье", "Стоимость и происхождение сверены с документами первоисточника."),
               ("landmark", "Банк работает с тем же комплектом", "Валютный контроль и проверка документов по аккредитиву."),
               ("file-search", "Недостающее запрашивается заранее", "Сертификат или акт инспекции приходят из страны отправления, а не когда товар уже на СВХ."),
               ("file-text", "Данные для ДТ готовы", "Из проверенных документов, без ручного переноса со сканов.")]
WITH_ARRIVAL = [("timer", "Декларация готова", "ДТ подаётся сразу по прибытии, документы к ней проверены."),
                ("badge-check", "Расхождения устранены заранее", "Проверенные документы: основание для автоматического выпуска.")]

slide(f"""
{title("Пока товар в пути, документы уже проверены")}
{journey_axis(sea_label="В пути: таможня и банк уже работают", sea_color=SEA)}
{journey_col(P.JX[0], P.JX[1] - 20, "До отгрузки", WITH_BEFORE, OK, OK_SOFT)}
{journey_col(P.JX[1] + 20, P.JX[2] - 20, "В пути", WITH_AT_SEA, SEA, "#ffffff", style=f"background:{SEA_SOFT};border:2px solid {mix(SEA, .45, SEA_SOFT)}")}
{journey_col(P.JX[2] + 20, P.JX[3], "По прибытии", WITH_ARRIVAL, OK, OK_SOFT)}
{journey_band("globe", "В Египте поставка, документы по которой поданы заранее, проходит по «зелёному коридору» с немедленным выпуском. Срок выпуска сократился с 16–29 до 3–9 дней, сообщил оператор национального единого окна в WCO News.", OK, OK_SOFT)}
""", src="Рабочие места таможни и разрешительных органов в Sila; Инструкция Банка России 181-И; Египет: справочный центр CargoX ACI (note 04); WCO News 99 (2022).")

# ================================================================================================= 11 экосистема
P.SENDS = [("package", "Иностранный поставщик", "Инвойс, упаковочный лист, сертификат происхождения"),
           ("ship", "Экспедитор или перевозчик", "Коносамент, авианакладная, CMR, железнодорожная накладная"),
           ("badge-check", "Органы по сертификации", "Сертификаты и декларации соответствия, фито- и ветсертификаты"),
           ("landmark", "Банк", "Аккредитив, инкассовое поручение"),
           ("building-complex", "Импортёр", "Контракт, условия поставки, коды ТН ВЭД")]
P.USES = [("file-check", "Таможенный представитель", "Данные для ДТ до прибытия товара"),
          ("shield-check", "Таможня", "Стоимость и происхождение, сверенные с первоисточником"),
          ("flask-conical", "Разрешительные органы", "Разрешительные документы по каждой позиции"),
          ("landmark", "Уполномоченный банк", "Комплект для валютного контроля и проверки по аккредитиву"),
          ("building-complex", "Импортёр", "Полный статус документов по поставке")]
SYNERGY = [("pen-tool", "Единые данные", "ДТ, банковская проверка и таможенный контроль используют одни и те же сведения."),
           ("undo-2", "Исправление у источника", "Исправленный документ направляет его отправитель, и все работают с новой версией."),
           ("users", "Сетевой эффект", "Каждый новый участник делает досье полнее для остальных.")]

slide(f"""
{title("Документ загружается один раз и используется всеми участниками")}
{say(P.ecosystem(), [(">Sent once, by its source<", ">Загружается один раз, первоисточником<"), (">Used by every party that needs it<", ">Используется всеми, кому нужен<"),
                    (">One file<", ">Досье поставки<"), (">Per shipment, checked as each document comes in; each party sees what its role needs<", ">Каждый документ проверяется при поступлении; участник видит то, что относится к его роли<")])}
<div style="position:absolute;left:120px;top:832px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
{"".join(f'<div class="card" style="padding:22px 26px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">{item(i, h, t, SEA, "#fff", 44, 20, 17)}</div>' for i, h, t in SYNERGY)}
</div>
""", src="Платформа Sila: запросы документов по ссылке, доступ по согласию, проверки, данные для ДТ и комплект для банка (docs/build/STATUS.md; research 22).")

# ================================================================================================= ДЛЯ ГОСУДАРСТВА
divider("Для государства", "Платежи, автоматический выпуск и контроль на основе документов, которым можно доверять",
        ["Что получают ФТС, Банк России и разрешительные органы", "Рабочее место таможни и платежи под риском до выпуска", "Стратегия ФТС, опыт других стран и пилот в одном ЦЭД"])

# ================================================================================================= гос 1: что получает государство
GOV_PAIRS = [("ФТС", ("Фиктивные инвойсы", "До 300 млрд ₽ недополученных платежей за пять лет, по оценке главы ФТС; занижение стоимости выявляется после выпуска."),
                      ("Стоимость сверена до выпуска", "Инвойс сравнивается с контрактом, проформой, экспортной декларацией страны отправления и ценами импорта.")),
             ("ФТС", ("Автоматически выпускается 28% ДТ", "СУР оценивает заявленные сведения; документы к ним остаются копиями, загруженными декларантом."),
                      ("Документы, которым можно доверять", "Документы от первоисточника, проверенные до прибытия: основание для автоматического выпуска без роста рисков.")),
             ("Банк России", ("Вывод средств через фиктивный импорт", "24,3 млрд ₽ выведено за рубеж в 2025 году, в основном через авансы по импорту, по которому товар не ввозился."),
                             ("Оплата сверена с поставкой", "Уполномоченный банк видит, что оплаченный товар отгружен и прибыл: контракт, транспортный документ и ДТ в одном досье.")),
             ("Разрешительные органы", ("Проверка на этапе декларирования", "Разрешительные документы проверяются, когда товар уже на СВХ; недостающее запрашивается из-за рубежа."),
                                       ("Проверка до прибытия", "Сертификаты и декларации соответствия, фито- и ветсертификаты проверены, пока товар в пути."))]


def gov_pairs(rh=132):
    out = [title("Что получает государство"),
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
    out.append(band(B + "Бесплатно для государства.</b> ЕАИС ФТС и системы ведомств не меняются; все решения остаются за таможней, банками и разрешительными органами.", OK, OK_SOFT, y=y0 + len(GOV_PAIRS) * (rh + gap) + 14))
    return "\n".join(out)


slide(gov_pairs(), src="В. Пикалев (pravo.ru, август 2025 года); итоговый доклад ФТС за 2025 год; Банк России: обзор о выводе средств за рубеж за 2025 год (cbr.ru); Инструкция Банка России 181-И; ТК ЕАЭС.")

# ================================================================================================= гос 2: рабочее место таможни
GOV6 = [("eye", "Импорт до прибытия", "По степени риска, по каждому посту"),
        ("coins", "Стоимость и происхождение", "С суммой платежей под риском по каждой поставке"),
        ("flask-conical", "Планирование контроля", "Досмотр и отбор проб назначаются до прибытия"),
        ("file-search", "Проверка любого документа", "По номеру или полученной копии"),
        ("chart-no-axes-column", "Ежемесячная справка", "Для руководителя каждой таможни"),
        ("monitor", "Без доработки систем", "Решения принимаются в ЕАИС ФТС и системах ведомств")]

slide(f"""
{title("Рабочее место таможни до прибытия товара")}
{P.screen(120, 190, 975, "screen-customs-desk.jpg", "Таможня: поставки по степени риска", "Повторно использованный инвойс, неподтверждённая преференция, расхождение в весе", 2311 / 1274)}
{P.screen(1135, 190, 665, "screen-agency-plan.jpg", "Разрешительный орган: план контроля", "Досмотр в порту назначен, пока товар в пути", 1541 / 1246)}
<div style="position:absolute;left:120px;top:842px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);column-gap:28px;row-gap:22px">
{"".join(item(i, h, t, size=40, hs=18, ls=16) for i, h, t in GOV6)}
</div>
""", src="Платформа Sila на демонстрационных поставках (15.10.2026); интерфейс на английском и арабском языках, русская версия к запуску в России; research 18 §3–§9, 06, 20.")

# ================================================================================================= гос 3: платежи под риском
VALUE3 = [("Заниженная стоимость", "Цена в инвойсе сравнивается с ценами импорта таких же товаров; отклонение показывается вместе с суммой платежей под риском."),
          ("Неподтверждённая преференция", "Тарифная преференция без надлежащего сертификата происхождения выявляется до выпуска."),
          ("Повторное использование документов", "Инвойс или коносамент, уже использованные в другой поставке, видны сразу.")]
VALUE_GAIN = [("Больше платежей", "Расхождения выявляются до выпуска, а не при контроле после него."),
              ("Меньше споров", "Документ подтверждён у первоисточника; запрашивать оригинал через год не нужно."),
              ("Решение за таможней", "Основой стоимости остаётся цена сделки (ТК ЕАЭС, ст. 39); отметка показывает инспектору, куда смотреть.")]


def flag_example():
    """an example of a value flag, as the officer's desk shows it: the payments on the declared value and at import prices"""
    bar = lambda label, v, w, color: (f'<div style="margin-top:14px"><div class="row" style="justify-content:space-between;font-size:17px;color:{BODY}">'
                                      f'<span>{label}</span><span style="font-weight:600;color:{NAVY}">{v}</span></div>'
                                      f'<div style="height:12px;border-radius:6px;background:{LINE};margin-top:6px"><div style="height:12px;border-radius:6px;width:{w}%;background:{color}"></div></div></div>')
    chip = lambda t: f'<span style="font-size:15.5px;color:{NAVY};border:1px solid {CARD_LINE};border-radius:8px;padding:6px 12px;background:#fff">{t}</span>'
    return (f'<p style="font-size:16px;color:{MUTED};margin-bottom:10px">Пример: поставка на рабочем месте инспектора</p>'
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
{title("Платежи под риском видны до выпуска товара")}
{at(120, 200, 820, "".join(f'<div class="card" style="padding:22px 30px;margin-bottom:{0 if k == 2 else 14}px"><div class="h3" style="font-size:24px">{h}</div>'
                          f'<p style="font-size:19px;line-height:1.45;color:{BODY};margin-top:8px">{t}</p></div>' for k, (h, t) in enumerate(VALUE3)))}
{at(1000, 176, 800, flag_example())}
{at(120, 708, 1680, f'<div class="card dark" style="padding:28px 38px;display:grid;grid-template-columns:repeat(3,1fr);gap:44px">' + "".join(
    f'<div><div style="font-size:22px;font-weight:600;color:#fff">{h}</div><p style="font-size:18px;line-height:1.45;color:{PALE};margin-top:6px">{t}</p></div>' for h, t in VALUE_GAIN) + '</div>')}
""", src="ТК ЕАЭС, ст. 38–39 (метод по стоимости сделки) и гл. 50 (контроль после выпуска); НДС 22% с 01.01.2026 (425-ФЗ). Поставка на слайде условная, расчёт иллюстративный.")

# ================================================================================================= гос 4: стратегия ФТС
NOW = [("server", "Декларирование сегодня", "Декларации подаются в электронном виде, 86% регистрируются автоматически. Автоматически выпускается лишь 28%: СУР оценивает заявленные сведения, а документы к ним остаются копиями декларанта."),
       ("scale", "Контроль после выпуска", "Стоимость и происхождение проверяются после выпуска: доначисления, запросы оригиналов через год. Дело А78-2989/2024 дошло до Верховного суда: сомнение требует проверки у органа, выдавшего документ."),
       ("hourglass", "Чего не хватает до 100%", "Для автоматического выпуска без роста рисков нужны документы, которым можно доверять: полученные от первоисточника и проверенные до прибытия товара.")]
BRINGS = [("users", "Все участники поставки", "Документы от первоисточников в одном досье"),
          ("shield-check", "Проверка до прибытия", "Стоимость, происхождение, согласованность"),
          ("blocks", "Данные для СУР", "По модели данных ВТамО и ЕАЭС"),
          ("lock", "Государственный уровень", "Хостинг в России, КЭП, аудит, русский язык")]

slide(f"""
{title("Стратегия ФТС до 2030 года")}
<div style="position:absolute;left:320px;right:320px;top:208px;height:3px;background:linear-gradient(90deg,{LINE},{SEA})"></div>
{tl_point(320, "2020", "Стратегия утверждена: 50% автоматизированных операций к 2024 году, 100% к 2030 году")}
{tl_point(960, "2025", "Автоматически регистрируется 86% деклараций, выпускается 28%")}
{tl_point(1600, "2030", "Цель: 100% автоматизированных операций", NAVY, True)}
<div style="position:absolute;left:120px;top:392px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
{"".join(f'<div class="card" style="padding:28px 30px;height:256px"><div class="row" style="align-items:center;gap:14px">{bubble(i, 46)}<div class="h3" style="font-size:22px">{h}</div></div>'
         f'<p style="font-size:17.5px;line-height:1.45;color:{BODY};margin-top:14px">{t}</p></div>' for i, h, t in NOW)}
</div>
{at(120, 676, 1680, f'<div class="card dark" style="padding:30px 36px"><div style="font-size:23px;font-weight:600;color:#fff">Что Sila даёт автоматическому выпуску</div>'
    '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:28px;margin-top:20px">'
    + "".join(f'<div>{ic(i, 30, PALE)}<div style="font-size:20px;font-weight:600;line-height:1.3;color:#fff;margin-top:14px">{h}</div><p style="font-size:17px;line-height:1.4;color:{PALE};margin-top:6px">{t}</p></div>' for i, h, t in BRINGS)
    + '</div></div>')}
""", src="Распоряжение Правительства 1388-р (23.05.2020), изменения 2401-р (07.09.2026); итоговый доклад ФТС за 2025 год; дело А78-2989/2024 (tks.ru, 27.05.2026).")

# ================================================================================================= гос 5: опыт других стран
CASES = [("Египет", "Предварительная информация о грузе обязательна для морских перевозок с октября 2021 года", [("16–29 → 3–9 дней", "Срок выпуска, по данным оператора единого окна (WCO News 99)"), ("+13%", "Таможенные доходы, по данным того же оператора"), ("26 ведомств, 30 портов", "Подключены к единому окну, по данным CargoX")]),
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

# ================================================================================================= гос 6: пилот
STEPS3 = [("Один ЦЭД", "Поставки поступают проверенными и ранжированными по риску; ЦЭД сравнивает срок выпуска и доначисления с предыдущими месяцами."),
          ("Все ЦЭД и ведомства", "Подключаются на тех же условиях, бесплатно, по мере получения результатов; разрешительные органы планируют контроль до прибытия."),
          ("Весь импорт до прибытия", "ФТС может предоставить поставкам с проверенными документами приоритет при автоматическом выпуске.")]
MEASURE = ["Срок от прибытия до выпуска", "Доля автоматического выпуска", "Платежи под риском, выявленные до выпуска", "Запросы документов на одну декларацию"]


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
{title("Пилот в одном ЦЭД с измеримым результатом")}
{steps_strip()}
{at(120, 476, 820, f'<div class="card" style="padding:32px 36px;height:330px"><div class="h3" style="font-size:24px">Что измеряется</div>'
    + "".join(f'<p style="font-size:21px;line-height:1.4;color:{NAVY};margin-top:18px">{t}</p>' for t in MEASURE) + '</div>')}
{at(980, 476, 820, f'<div class="card dark" style="padding:32px 36px;height:330px;display:flex;flex-direction:column;justify-content:space-between">'
    + "".join(f'<p style="font-size:22px;font-weight:600;line-height:1.35;color:#fff">{t}</p>' for t in [
        "Бесплатно для ФТС и всех ведомств", "ЕАИС ФТС и системы ведомств не меняются",
        "Все решения остаются за таможней и органами", "Любой ЦЭД подключается на тех же условиях"])
    + '</div>')}
{band(B + "Египет вводил порядок поэтапно:</b> сначала морские перевозки, обязательно с октября 2021 года после пробного периода, затем авиаперевозки.", y=846)}
""", src="Платформа Sila: таможенные посты, инспекторы и руководители, доступ до прибытия, ежемесячная справка; Египет: закон о таможне 207/2020 и CargoX.")

# ================================================================================================= БИЗНЕС-МОДЕЛЬ
divider("Бизнес-модель", "Бесплатный старт, статус оператора, собственное декларирование",
        ["Модель роста через таможенных представителей", "Четыре шага плана, конкуренты и тарифы", "Источники выручки, прогноз и условия работы в России"])

# ================================================================================================= модель роста
P.FLY = [("file-check", "Представитель получает бесплатное рабочее место"), ("building-complex", "Поставки клиентов оформляются в Sila"),
         ("link", "Поставщики и банки подключаются по ссылке"), ("shield-check", "Таможня видит проверенные досье"),
         ("flag", "Статус оператора, больше поставок")]
GTM = [("file-check", "Вход через таможенных представителей", "Импортные декларации подают таможенные представители. Рабочее место в Sila бесплатно и не требует изменений у других участников."),
       ("link", "Каждая поставка приводит участников", "Поставщики, экспедиторы, агенты и банки подключаются по ссылке к поставкам, в которых участвуют."),
       ("shield-check", "Таможня видит результат", "Проверенные досье до прибытия: главный аргумент за электронный документооборот ВЭД через операторов."),
       ("file-text", "Sila декларирует сама", "Как таможенный представитель из реестра ФТС: по проверенным данным и дешевле рынка.")]

slide(f"""
{title("Модель роста: через таможенных представителей к их клиентам")}
{say(P.flywheel(), [(">More files<", ">Больше поставок<"), (">each one leaves verified data<", ">каждая оставляет проверенные данные<")])}
{at(1100, 250, 700, "".join(f'<div style="margin-bottom:{0 if k == len(GTM) - 1 else 40}px">{item(a, b, c, size=58, hs=24, ls=19)}</div>' for k, (a, b, c) in enumerate(GTM)))}
""", src="research 05 §2, §5 (представители как канал продаж); research 09 §4.2 (распространение); ТК ЕАЭС, ст. 104 (таможенный представитель).")

# ================================================================================================= четыре шага
P.STEP_WHEN = ["С запуска", "2027–2028", "2028", "2029–2030"]
P.STEP4 = [("Бесплатный доступ", "Импортёры, таможенные представители, банки и таможня работают в Sila бесплатно; это обеспечивает быстрое распространение.",
            "Первые представители и пилот в одном ЦЭД", "Ничего: бесплатный доступ как осознанный выбор"),
           ("Статус оператора", "Sila аккредитуется как оператор ГИС ЭПД и как оператор электронных документов внешней торговли.",
            "Российское юрлицо, хостинг в России, аккредитация Минтранса", "Плата за документы, как у операторов ЭПД"),
           ("Таможенный представитель", "Sila включается в реестр ФТС и подаёт декларации сама: по проверенным данным, по цене ниже рынка.",
            "Включение в реестр; изменение законодательства не требуется", "Вознаграждение за декларирование"),
           ("ЭДО ВЭД", "Документы к импортной декларации поступают через аккредитованных операторов, как перевозочные с 2026 года; такие поставки получают приоритет при автоматическом выпуске.",
            "Решение Правительства и ФТС; прецедент: 140-ФЗ и ГИС ЭПД", "Плата за каждое досье, которое ведёт Sila")]

slide(f"""
{title("Четыре шага плана")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:44px">
{say("".join(P.step_card(i, *s) for i, s in enumerate(P.STEP4)), [(">Needs<", ">Условие<"), (">Earns<", ">Доход<")])}
</div>
{"".join(at(120 + (i + 1) * 431 - 38, 196 + 285 - 14, 32, ic("arrow-right", 30, SEA, 2.2)) for i in range(3))}
{at(120, 800, 1680, f'<div style="height:64px;border-radius:14px;background:{SEA_SOFT};border:1px solid {mix(SEA, .2, SEA_SOFT)};display:flex;align-items:center;gap:14px;padding:0 26px">'
    f'{ic("landmark", 26, SEA)}<span style="font-size:20px;color:{NAVY}"><b style="font-weight:600">Параллельно, с запуска:</b> государственные ИТ-контракты на базе платформы: ФТС, разрешительные органы, ГосЛог, цифровые коридоры ЕАЭС</span></div>')}
""", src="140-ФЗ от 07.06.2025 и реестр операторов ГИС ЭПД (Минтранс); ТК ЕАЭС, ст. 104, и Приказ ФТС 216 от 19.03.2026 (реестр таможенных представителей); Стратегия ФТС до 2030 года (1388-р).")

# ================================================================================================= госконтракты
P.ROOT_BANDS = [("Через каждый импорт", "ФТС и органы, выдающие разрешительные документы", 14,
                 [(196, ["Customs", "Россельхознадзор", "Роспотребнадзор"]), (160, ["Росаккредитация", "Минпромторг", "Росздравнадзор", "и другие"])]),
                ("В собственных системах", "Что каждое ведомство ведёт помимо импорта", 22,
                 [(212, ["Лицензии и разрешения", "Проверки и лаборатории", "Реестры"]), (212, ["Электронные архивы", "Закупки", "Госуслуги"])]),
                ("Затем смежные ведомства и ЕАЭС", "Каждое ведомство приводит тех, с кем работает", 14,
                 [(150, ["Минтранс", "ФНС", "Банк России", "Минфин"]), (210, ["Минэкономразвития", "ЕЭК и страны ЕАЭС", "Далее"])])]
P.ROOT_STEPS = [("door-open", "Бесплатный вход через импорт", "Таможня и ведомства видят свои поставки до прибытия, без затрат."),
                ("workflow", "Часть повседневной работы", "Сотрудники, правила и данные ведомств работают в Sila; хостинг и аудит государственного уровня."),
                ("handshake", "Присутствие до конкурса", "Sila знает процессы и людей ведомства и уже работает внутри него."),
                ("landmark", "Следующая система ведомства", "Лицензии, проверки, реестры, госуслуги: на основе того, что уже работает."),
                ("share-2", "Расширение на смежные ведомства", "Каждое ведомство приводит тех, с кем взаимодействует, в России и в ЕАЭС.")]

slide(f"""
{title("Через импорт к государственным ИТ-контрактам")}
{say(P.root_tree(), [(">Customs<", ">ФТС<")])}
{say(P.root_steps(), [(">How a root becomes a contract<", ">Как участие превращается в контракт<"), (">Each award pays to build, then to run, for years.<", ">Каждый контракт оплачивает разработку, затем сопровождение на годы.<")])}
""", src="Разрешительные документы при ввозе: ТН ВЭД ЕАЭС и решения ЕЭК; ГосЛог: Минтранс; платформа Sila (docs/build/STATUS.md).")

# ================================================================================================= конкуренты
COMP = [("send", "Электронный документооборот", [
            ("СКБ Контур, Тензор (СБИС), Такском", "Операторы ЭДО и ГИС ЭПД: миллионы пользователей и квалифицированная подпись",
             "Не работают с иностранным поставщиком и не сверяют документы между собой; Sila ведёт поставку целиком, вместе с банком и таможней"),
            ("CargoX", "Обязательный канал документов в Египте с 2021 года, сертификация в ОАЭ в 2025 году",
             "В России не представлена; у Sila уже есть участники поставки и рабочее место таможни")]),
        ("file-text", "Таможенное декларирование", [
            ("Альта-Софт (Альта-ГТД), Контур.Декларант", "Программы для заполнения ДТ, в которые данные переносят со сканов",
             "Sila формирует данные для ДТ из проверенных документов, без ручного ввода"),
            ("≈ 681 действующий таможенный представитель", "Декларирование: 12–26 тыс. ₽ за ДТ по открытым прайсам",
             "Sila декларирует по нижней границе рынка: документы уже проверены")])]

slide(f"""
{title("Конкуренты и преимущества Sila")}
{at(120, 188, 1680, f'<div style="display:grid;grid-template-columns:654px 1fr;gap:40px;padding:0 34px;font-size:17px;font-weight:600;color:{MUTED}"><div>Кто ещё на рынке</div><div>Преимущество Sila</div></div>')}
{at(120, 226, 1680, "".join(f'<div style="margin-bottom:22px">{comp_card(*c)}</div>' for c in COMP)
    + f'<div style="border-radius:14px;background:{SEA_SOFT};border:1px solid {mix(SEA, .2, SEA_SOFT)};display:flex;align-items:center;gap:16px;padding:18px 26px">'
    f'{ic("link", 26, SEA)}<span style="font-size:19px;line-height:1.45;color:{NAVY}"><b style="font-weight:600">Смежные системы, а не конкуренты:</b> ГИС ЭПД и ГосЛог ведут перевозочные документы, ЕАИС ФТС принимает декларации, банки сохраняют собственные системы.</span></div>')}
""", src="Реестр операторов ГИС ЭПД (Минтранс); Альта-Софт и СКБ Контур (сайты компаний); CargoX (research 09 §8.3); прайсы представителей: selsup.ru (август 2026 года).")

# ================================================================================================= тарифы
P.PRICE3 = [("Бесплатно", "До статуса оператора",
             ["Для всех участников в России: импортёров, представителей, банков и таможни", "Бесплатный доступ как осознанный выбор, для быстрого распространения"],
             "Какие издержки снижает", ["Повторные запросы документов банком и таможней", "Доначисления после выпуска", "Исправление документов, когда товар уже на СВХ"]),
            ("Декларирование", "С 2028 года",
             ["Вознаграждение таможенного представителя за ДТ", "По нижней границе открытых прайсов"],
             "Кто платит", ["Импортёр, вместо стороннего представителя", "Сегодня: 12–26 тыс. ₽ за декларацию"]),
            ("Обработка досье", "С 2029 года",
             ["За каждое импортное досье, которое ведёт Sila", "1 000 ₽: ниже минимального таможенного сбора 2026 года (1 231 ₽)"],
             "Кто платит", ["Импортёр, по модели операторов ЭПД", "В первый год половина ставки, далее полная"])]

slide(f"""
{title("Бесплатный старт, затем плата за декларирование и обработку досье")}
{say(P.price_steps(), [(">Pricing power<", ">Рост выручки<")])}
""", src="Таможенные сборы с 01.01.2026: Постановление Правительства 1637 в редакции 1638; тарифы операторов ЭПД: Точка, Контур.Логистика; прайсы представителей: selsup.ru (август 2026 года).")

# ================================================================================================= Египет и прецедент
EG_RU = [("Египет, морские перевозки: оплачиваемых заявок в год", 425, "≈ 425 тыс.", NAVY, FAINT),
         ("Россия, все виды транспорта: импортных ДТ в год", 2400, "≈ 2,4 млн", SEA, SEA)]
eg_bars = "".join(f'<div style="margin-top:{24 if k else 30}px"><div style="font-size:19px;color:{BODY}">{lab}</div><div class="row" style="align-items:center;gap:18px;margin-top:8px">'
                  f'<div style="width:{v / 2400 * 560:.0f}px;height:46px;border-radius:10px;background:{c}"></div><span style="font-size:24px;font-weight:600;color:{tc}">{t}</span></div></div>'
                  for k, (lab, v, t, tc, c) in enumerate(EG_RU))

slide(f"""
{title("Опыт Египта: обязательный электронный канал документов")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 {stat("Окт. 2021", "Подача до отгрузки обязательна", "Морем; авиа с 1 января 2026 года", 48)}
 {stat("≈ 425 тыс.", "Оплачиваемых морских заявок в год", "Оценка по отчётности CargoX", 48)}
 {stat("31–35 $", "Доля CargoX с заявки", "Из 160–175 $, уплачиваемых за заявку", 48)}
 {stat("16–29 → 3–9", "Дней до выпуска", "WCO News; таможенные доходы +13%", 48)}
</div>
{at(120, 470, 980, f'<div class="card" style="padding:30px 38px;height:470px;display:flex;flex-direction:column"><div class="h3" style="font-size:25px">Масштаб: Египет и Россия</div>{eg_bars}'
    f'<p style="font-size:18px;line-height:1.45;color:{NAVY};margin-top:auto;padding-top:16px;border-top:1px solid {LINE}">Импортных деклараций в России в 5,6 раза больше, чем морских заявок в Египте. Ставка Sila значительно ниже египетской: 1 000 ₽ против 160–175 $ за заявку.</p></div>')}
{at(1140, 470, 660, f'<div class="card dark" style="padding:34px 38px;height:470px;display:flex;flex-direction:column"><div style="font-size:25px;font-weight:600;color:#fff">В России прецедент уже есть</div>'
    f'<p style="font-size:19px;line-height:1.45;color:#dbe7f6;margin-top:20px">Египет: закон обязал иностранного экспортёра направлять документы через утверждённый канал до отгрузки; CargoX подключена к национальному единому окну NAFEZA.</p>'
    f'<p style="font-size:19px;line-height:1.45;color:#dbe7f6;margin-top:14px">Россия: по 140-ФЗ с 1 сентября 2026 года перевозочные документы оформляются только электронно, через аккредитованных операторов ГИС ЭПД: 45 млн документов и 25 тыс. компаний к августу 2026 года.</p>'
    f'<p style="font-size:19px;line-height:1.45;color:#fff;font-weight:500;margin-top:auto;padding-top:20px;border-top:1px solid {RULE_DARK}">Следующий шаг: тот же порядок для документов к импортной декларации, Sila в числе операторов.</p></div>')}
""", src="CargoX ACI, прайс и справочный центр (note 04 §4); WCO News 99 (2022); импортные ДТ России: оценка по итоговому докладу ФТС за 2025 год; ГИС ЭПД: 140-ФЗ, Минтранс (август 2026 года).")

# ================================================================================================= источники выручки
STREAMS = [("Обработка досье", "Импортёры, за каждое досье, которое ведёт Sila", "ЭДО ВЭД", "С 2029 года; полностью с 2030", 2.4, 2.4, "При ставке 1 000 ₽ за каждое импортное досье"),
           ("Декларирование", "Импортёры, вместо стороннего представителя", "Таможенный представитель", "С 2028 года", 29, 62, "Вознаграждение представителей за импортные ДТ, оценка"),
           ("Банки", "Валютный контроль и проверка документов по аккредитиву", "Статус оператора", "С 2028 года", None, None, "Не в модели: цена согласуется с каждым банком"),
           ("Госконтракты", "ФТС, разрешительные органы, ГосЛог, ЕАЭС", "Параллельно", "С запуска", None, None, "Не прогнозируется: цена по каждому контракту")]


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
{title("Четыре источника выручки")}
{stream_rows()}
{at(120, 726, 1680, f'<div style="border-radius:14px;background:#fff;border:1px solid {CARD_LINE};display:flex;align-items:center;gap:16px;padding:18px 26px">'
    f'{ic("users", 26, SEA)}<span style="font-size:19px;line-height:1.45;color:{NAVY}"><b style="font-weight:600">Бесплатно до статуса оператора:</b> импортёры, представители, банки и таможня ничего не платят.</span></div>')}
{at(120, 828, 1680, f'<div class="card" style="padding:22px 30px;display:flex;align-items:center;gap:22px;background:{SEA_SOFT};border-color:{mix(SEA, .2, SEA_SOFT)}">{bubble("ban", 50, SEA, "#fff")}'
    f'<div><div style="font-size:21px;font-weight:600;color:{NAVY}">Что Sila не взимает</div><p style="font-size:18px;line-height:1.45;color:{BODY};margin-top:4px">Хранение на СВХ, портовые и терминальные сборы, демередж и таможенные платежи остаются за складами, терминалами, линиями и государством. Sila работает с их документами, но не берёт этих денег.</p></div></div>')}
""", src="Импортные ДТ: ≈ 2,4 млн в год (оценка по докладу ФТС за 2025 год); прайсы представителей 12–26 тыс. ₽ (selsup.ru, август 2026 года); модель: research/models/russia-financials/plan.py.")

# ================================================================================================= прогноз выручки
YEARS = list(range(2027, 2036))
# research/models/russia-financials/plan.py prints these (RUB bn, 2026 prices, revenue only)
PLAN = [("Обработка досье", "С 2029 года; полная ставка с 2030", "#5481c2", [0.00, 0.00, 0.17, 0.54, 0.64, 0.68, 0.73, 0.78, 0.80], 4.3),
        ("Декларирование", "С 2028 года; 8% импортных ДТ к 2035", SEA, [0.00, 0.14, 0.43, 0.86, 1.15, 1.44, 1.73, 2.02, 2.30], 10.1)]
PLAN_TOTAL = [0.00, 0.14, 0.60, 1.40, 1.79, 2.12, 2.46, 2.79, 3.10]
OTHERS = [("ЭДО ВЭД с 2031 года", "Те же шаги на два года позже", 3.03, 12.8),
          ("Без обязательного ЭДО", "Импортёры выбирают оператора сами", 2.50, 10.9),
          ("Только декларирование", "Без решений государства", 2.30, 10.1)]
f2 = lambda v, d=2: f"{v:.{d}f}".replace(".", ",")


def stacked(x0=210, y0=236, w=820, h=560, vmax=3.5, step=0.5):
    out = []
    for k in range(int(vmax / step) + 1):
        v = k * step
        y = y0 + h - v / vmax * h
        out.append(f'<line x1="{x0}" y1="{y:.0f}" x2="{x0 + w}" y2="{y:.0f}" stroke="{LINE}" stroke-width="1"/>')
        out.append(f'<text x="{x0 - 16}" y="{y + 6:.0f}" text-anchor="end" font-family="Inter" font-size="17" fill="{MUTED}">{f2(v, 1)}</text>')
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
            out.append(f'<text x="{cx:.0f}" y="{base - 12:.0f}" text-anchor="middle" font-family="Inter" font-size="19" font-weight="600" fill="{NAVY}">{f2(PLAN_TOTAL[i])}</text>')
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
{title("Прогноз выручки: около 3,1 млрд ₽ в год к 2035 году")}
{stacked()}
{plan_legend()}
{at(120, 900, 1680, f'<p style="font-size:16px;line-height:1.5;color:{BODY}">Выручка до расходов, в ценах 2026 года, при объёме импорта на уровне 2025 года (≈ 2,4 млн импортных ДТ). <b style="color:{NAVY};font-weight:600">Бесплатно</b> до статуса оператора. <b style="color:{NAVY};font-weight:600">Обработка досье:</b> 1 000 ₽; через операторов проходит 70% досье в 2029 году, 90% в 2030 году и 95% далее, из них Sila ведёт от 20% до 35%. <b style="color:{NAVY};font-weight:600">Декларирование:</b> 12 000 ₽ за ДТ, от 0,5% импортных деклараций в 2028 году до 8% в 2035 году. <b style="color:{NAVY};font-weight:600">Не включены:</b> банки и госконтракты.</p>')}
""", src="Модель: research/models/russia-financials/plan.py; объёмы и цены: research/notes/15_ext_russia_market.md. Декларирование не зависит от решений государства и остаётся в любом сценарии.")

# ================================================================================================= условия работы
TERMS = [("building-complex", "Российское юрлицо", "Работа в России ведётся через российскую компанию: она получает аккредитацию оператора и включается в реестр таможенных представителей."),
         ("server", "Локализация данных", "Персональные данные граждан России хранятся в базах данных на территории России (152-ФЗ, ст. 18, ч. 5); платформа размещается у российского облачного провайдера."),
         ("file-pen-line", "Квалифицированная подпись", "Юридически значимые документы подписываются КЭП по 63-ФЗ; собственная подпись Sila действует наряду с ней."),
         ("shield-check", "Требования к КИИ", "Таможня и банки относятся к субъектам КИИ (325-ФЗ, с 1 марта 2026 года); Sila как их поставщик выполняет эти требования."),
         ("scale", "Санкционная оценка", "До выхода на рынок Sila, кувейтская компания, получает юридическое заключение о рисках санкций США и ЕС, включая вторичные."),
         ("users", "Русский язык", "Интерфейс, правила, уведомления и документы на русском языке; терминология ТК ЕАЭС и ФТС.")]

slide(f"""
{title("Условия работы в России")}
<div style="position:absolute;left:120px;top:196px;width:1680px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
{"".join(f'<div class="card" style="padding:30px 32px;height:330px;display:flex;flex-direction:column">{bubble(i, 56)}<div class="h3" style="font-size:23px;margin-top:20px">{h}</div><p style="font-size:18px;line-height:1.45;color:{BODY};margin-top:10px">{t}</p></div>' for i, h, t in TERMS)}
</div>
""", src="152-ФЗ «О персональных данных»; 63-ФЗ «Об электронной подписи»; 325-ФЗ от 31.07.2025 (КИИ); ограничения США на ИТ-услуги для России с 12.09.2024 (OFAC; b1.ru); ТК ЕАЭС, ст. 104.")

# ================================================================================================= дорожная карта
P.COLS = ["Первые месяцы", "2027", "2028–2029", "2030"]
P.TRACKS = [("users", "Представители и импортёры", ["Закрытое тестирование с одним таможенным представителем и его клиентом", "Поставки клиентов представителей в Sila, бесплатно",
                                                    "Sila в реестре ФТС и декларирует сама; плата за досье с 2029 года", "Sila ведёт до трети импортных досье и подаёт более 3% ДТ"]),
            ("shield-check", "Таможня и ведомства", ["Эксперт с опытом работы в таможне проверяет документацию", "Пилот рабочего места до прибытия в одном ЦЭД",
                                                     "Документы ВЭД через аккредитованных операторов (2029)", "Поставки от операторов в приоритете автоматического выпуска"]),
            ("landmark", "Государство и ЕАЭС", ["Перечень доступных контрактов и заказчиков", "Аккредитация оператора ГИС ЭПД (Минтранс)",
                                                "Первые контракты с ФТС и ведомствами; ГосЛог", "Цифровые транспортные коридоры ЕАЭС"]),
            ("blocks", "Продукт", ["Российское юрлицо, хостинг в России, КЭП, русский интерфейс", "ТН ВЭД, нормы ЕАЭС и ФТС в правилах проверки",
                                   "Данные для ДТ из проверенных документов; комплект для валютного контроля", "Сквозной процесс от документа поставщика до выпуска"])]

slide(f"""
{title("Дорожная карта до 2030 года")}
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
