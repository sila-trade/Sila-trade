// The tariff codes the requirements read (requirements.ts), each list from the text that sets it. A line is on a list
// when its 12-digit code starts with one of the list's codes. Nothing here depends on the rest of the app, so every
// module can read the same lists.

/** The goods on a list of codes: a line's code starts with one of them. */
export const onList = (list: readonly string[], hs: string) => { const code = hs.replace(/\D/g, ""); return list.some((p) => code.startsWith(p)); };

/**
 * Arms and related materiel as Kuwait's tariff names them: every line the bans on arms read (the UN's on Iran and on
 * North Korea), one list, so a ban can never stop at the headings someone happened to think of. The class is the
 * tariff's own: weapons and ammunition and their propellant, tanks and armoured fighting vehicles, and every line the
 * tariff names as military, combat, war vessels or for arms. A guard holds it over the whole tariff
 * (server/test/arms-list.test.ts): a line whose own name says so is here, or named there as not arms with its reason
 * (audit 4 RL-05).
 */
export const ARMS = [
  "93", // arms and ammunition, their parts and accessories
  "360100000003", // propellent powders for firearms
  "650610300000", // military helmets
  "8710", // tanks and other armoured fighting vehicles, and their parts
  "880100000001", "880100000005", "880100000007", // military balloons, dirigibles, gliders and aircraft without an engine
  "880211000001", "880212000001", // helicopters for military purposes
  "880220000001", "880230000001", "880240000001", // aeroplanes for military purposes
  "880400000001", // parachutes for military purposes
  "880521000001", "880521000002", // air combat simulators and their parts
  "880529000001", "880529000002", // ground flying trainers for military purposes and their parts
  "880710000001", "880720000001", // propellers, rotors and undercarriages for military purposes
  "890610", // warships
  "890690100000", // warboats and warcraft of all kinds
  "890690900004", // submarines
  "901310000001", // telescopic sights for fitting to arms
] as const;

/**
 * The goods the UN Security Council bars every Member State from procuring from North Korea, whether or not they
 * originate there (Chapter VII; binding on Kuwait by the UN Charter, Art. 25). Each code with the paragraph that bars it.
 */
export const DPRK_BANNED = [
  // arms and related materiel (Res. 1718 (2006), para. 8(a)(i), (b); Res. 1874 (2009), para. 9: all arms and related materiel)
  ...ARMS,
  "2701", "2601", "7201", "7203", "7205", "7206", // coal, iron ore, iron (Res. 2371 (2017), para. 8)
  "7108", "2614", "261590", "280530", "2846", // gold, titanium ore, vanadium ore, rare earth minerals (Res. 2270 (2016), para. 30)
  "2603", "74", "2604", "75", "261610", "7106", "2608", "79", // copper, nickel, silver, zinc (Res. 2321 (2016), para. 28)
  "9703", // statues (Res. 2321 (2016), para. 29)
  "03", "1604", "1605", // seafood in all forms (Res. 2371 (2017), para. 9)
  "2607", "78", // lead and lead ore (Res. 2371 (2017), para. 10)
  "50", "51", "52", "53", "54", "55", "56", "57", "58", "59", "60", "61", "62", "63", // textiles (Res. 2375 (2017), para. 16)
  "07", "08", "12", "25", "44", "84", "85", "89", // food and agricultural products, earth and stone, wood, machinery, electrical equipment, vessels (Res. 2397 (2017), para. 6)
  // the nuclear and missile items of S/2006/814 and S/2006/815 (Res. 1718 (2006), para. 8(a)(ii), (b)): the headings
  // IRAN_LISTED holds for the same lists, beyond chapters 84 and 85 (audit R3-2, I-53)
  "2844", "2845", "3801", "8109", "8112", "880260", "8806", "9014", "9022", "9026", "9031",
] as const;

/**
 * Cultural property of every kind, as the UN's resolutions on Iraq and Syria name it ("cultural property and other items
 * of archaeological, historical, cultural, rare scientific, and religious importance": Res. 1483 (2003), para. 7; Res. 2199
 * (2015), para. 17): paintings, prints, sculptures, collections and antiques (97.01 to 97.03, 97.05, 97.06; the HS's
 * Chapter 97 Note 5(B) puts an ancient statue in 97.03, never 97.06). Stamps (97.04) are left out (audit R3-2, I-54).
 */
export const CULTURAL_PROPERTY = ["9701", "9702", "9703", "9705", "9706"] as const;

/**
 * Arms and related materiel the UN Security Council bars every Member State from procuring from Iran, whether or not
 * they originate there (Res. 1747 (2007), para. 5; back in force since 27 September 2025 under Res. 2231 (2015), paras.
 * 11-12; binding on Kuwait by the UN Charter, Art. 25; audit RL-02): the arms Kuwait's tariff names (ARMS).
 */
export const IRAN_ARMS = ARMS;

/**
 * Where the nuclear and missile items Iran may not export, nor any Member State procure from it, may fall in the tariff
 * (Res. 1737 (2006), para. 7: the items in S/2006/814, the Nuclear Suppliers Group's trigger list, and S/2006/815, the
 * Missile Technology Control Regime's annex; back in force since 27 September 2025 under Res. 2231 (2015), paras.
 * 11-12). By chapter, as the lists' items fall (the owner, audit 228 KRC-11): inorganic and organic chemicals (28, 29),
 * miscellaneous chemical products (38), iron and steel and their articles, copper, nickel, aluminium (72-76), other base
 * metals (81), machinery and electrical equipment (84, 85), aircraft and spacecraft (88), and instruments (90); arms
 * (93) are banned outright (IRAN_ARMS). A condition on files from or through Iran, said to the broker with "customs
 * decides", never a ban: most goods there are none of the listed items, and Kuwait trades with Iran (no general ban
 * found in force, December 2026).
 */
export const IRAN_LISTED = ["28", "29", "38", "72", "73", "74", "75", "76", "81", "84", "85", "88", "90"] as const;
/**
 * The headings the items on S/2006/814 and S/2006/815 themselves fall in: radioactive elements and isotopes, heavy water,
 * nuclear-grade graphite, zirconium and hafnium, beryllium, reactors and their fuel, reaction engines, machine tools, the
 * furnaces, centrifuges and pumps of enrichment and reprocessing plants, spacecraft and launch vehicles, unmanned
 * aircraft, navigation and guidance, and the measuring instruments both lists name. North Korea's full ban covers each
 * (Res. 1718 (2006), para. 8(b)); Iran's condition reads their chapters, IRAN_LISTED.
 */
export const UN_LISTS_HEADINGS = ["2844", "2845", "3801", "8109", "8112", "8401", "8412", "8414", "8417", "8419", "8421", "8456", "8457", "8458",
  "8459", "8460", "8461", "8462", "8463", "8464", "8465", "8514", "880260", "8806", "9014", "9022", "9026", "9031"] as const;

/** Meat of all kinds, poultry and birds and their products: a halal slaughter certificate (PAFN Resolution 6/2023 Art. 18.7, 23). */
export const MEAT_HS = ["0201", "0202", "0204", "0205", "0206", "0207", "0208", "0209", "0210", "1601", "1602"];
/** Sausages and prepared or preserved meat (16.01, 16.02): meat products, which may be made elsewhere than the raw meat's
 * origin (PAFN Resolution 6/2023, Art. 25). */
export const MEAT_PRODUCTS = ["1601", "1602"];
/**
 * The goods PAFN asks a halal certificate for: meat (MEAT_HS), and food made with meat, animal fats or other ingredients
 * of animal origin (Art. 26): offal, animal fats, gelatin, soups and broths, stuffed pasta.
 */
export const HALAL_HS = [...MEAT_HS, "0504", "1501", "1502", "1503", "1506", "151610", "15179011", "160300100", "3503", "2104", "190220"];

/**
 * Semen for artificial insemination, ova, embryos and hatching eggs: they enter with a certificate of origin and an
 * attested veterinary certificate, and are sampled for the necessary tests (GCC Veterinary Quarantine Law, Art. 1
 * "animal products", Art. 16, 17). By their own lines: the rest of 05.11 (horse hair, cochineal, sinews) is not them
 * (final audit FA-01).
 */
export const GERMPLASM = ["040711", "040719", "051110", "051199900002", "051199900003", "051199900004", "051199900005", "051199900006", "051199900007", "051199900008", "051199900009"];

/** Chilled carcasses and cuts, poultry and birds: the veterinary inspection at the border (Resolution 6/2023, Art. 31). */
export const CHILLED_MEAT = [
  "0201", // bovine meat, fresh or chilled
  "020410", "020421", "020422", "020423", "020443100001", "020443100002", // lamb and sheep, fresh or chilled (minced among them)
  "02045011", "02045021", "02045031", // goat, fresh or chilled (carcasses, cuts, joints): not the frozen lines (audit CR9-006)
  "02071", "02072", "02074", "02075", "02076", // poultry
  "020860100001", "020860100002", "020890210001", "020890210002", "020890310000", // camel and game, fresh or chilled (audit R3-2)
];
/** Gas cylinders for domestic cooker gas (LPG) and their valves: only KOTC and KNPC import them (MOCI Decision 169/2025;
 * audit AGT-005). The code can't tell whether the importer is one of them: a condition, never a block. */
export const LPG_CYLINDERS = ["731100300000", "701990700000", "848180300000"]; // steel and fibreglass cylinders, valves (audit R3-2, I-58)
/**
 * The goods the Import Law leaves outside it (Law 43/1964 Art. 4(1); audit LKW-007): fresh vegetables and fruit, and
 * livestock and any live animal whose meat is eaten. A file of them alone needs no import licence. Where a heading takes
 * fresh and dried fruit alike (0803 to 0806), the tariff's own lines say which: the fresh lines are outside, the dried
 * inside (audit R3-2-009: fresh dates were asked a licence and dried limes not, the list cut at headings); a line that
 * says neither (pineapples, pressed dates) stays as the heading was. The live animals eaten are a kind, not a purpose:
 * rabbits, pigeons, partridge, quail and live food fish (R3-2-024); ornamental fish and birds stay inside.
 */
export const IMPORT_LAW_EXCLUDED = ["0701", "0702", "0703", "0704", "0705", "0706", "0707", "0708", "0709",
  "080310000001", "080390000001", "080410100000", "080420100000", "080450100001", "080450200001", "080450300001",
  "080510000001", "080521", "080522", "080529", "080540000001", "080550100000", "080590", "080610", "0807", "0808", "0809", "0810",
  "0102", "0104", "0105", "010613", "010614", "010639100001", "010639100003", "010639100005", "010639100009", "03019"];
/**
 * Air conditioners (8415): those working with R22 are barred (Customs Circular 16/2026, relaying MOCI Ministerial
 * Decision 19/2026, Art. 1), which the code can't tell. Their parts (8415.90) are not: Art. 2 lets spare parts for R22
 * air conditioners be imported for ten years from the decision (22 February 2026; read from customs' scan, round 2 FA-123).
 */
export const AIR_CONDITIONERS = ["841510", "841520", "84158"];
/** Cosmetics and toiletries (33.03 to 33.07): MOCI Decisions 165 and 168/2022 bar those containing listed carcinogens. */
export const COSMETICS = ["3303", "3304", "3305", "3307"];
/** Beef and its products, as the beef bans and their lifts name them (fresh, chilled, frozen and processed, and its
 * derivatives and products: bovine meat dried, salted or smoked, bovine fats and sausages; audit R3-2, I-55). */
export const BEEF = ["0201", "0202", "020610", "020621", "020622", "020629", "021020", "150210", "150290100000", "16010020", "160250"];
/** Ruminant meat (cattle, sheep, goats) and its products, as the ruminant bans and their lifts name them. */
export const RUMINANT_MEAT = ["0201", "0202", "0204", "020610", "020621", "020622", "020629", "020680", "020690", "021020", "1502", "16010020", "160250", "160290"];
/** Preparations of every kind MOCI Decision 165/2022 bans with lilial in them: perfumes and cosmetics, soaps, detergents
 * and cleaning preparations, polishes (Customs Instruction 99/2022). */
export const LILIAL_GOODS = ["3303", "3304", "3305", "3306", "3307", "3401", "3402", "3405"];
/** Goods Customs Circular 93/2018 names that are made shaped like explosives: alarm clocks, lighters, cups, perfume bottles. */
export const EXPLOSIVE_SHAPED = ["9105", "9613", "6912", "7013", "3303"];
/** Melamine tableware (Customs Instruction 79/2007 bars it where it contains urea-formaldehyde). */
export const MELAMINE_TABLEWARE = ["392410390004"];
/** Manufactured goods, chapters 39 to 97 (plastics to works of art): items that can carry a permanent marking of their
 * country of origin, as Customs Instruction 68/2009 reads them; the raw, the bulk and the food of chapters 1 to 38 don't. */
export const MARKABLE = Array.from({ length: 59 }, (_, i) => String(39 + i)).filter((c) => c !== "77");
/** The building materials Ministerial Decision 16/2025 holds to the Kuwait Quality Mark, by the technical regulation
 * PAI's announcement names: ribbed rebar (KWS GSO ISO 6935-2: bars with ribs, 7213.10 and 7214.20), Portland cement
 * (KWS GSO ASTM C150: white 2523.21 and other 2523.29), solid concrete bricks and autoclaved aerated concrete blocks, the
 * "white brick" (KWS 1895, KWS GSO EN 771-4: 6810.11). PAI's own conformity list carries each line (queried 23 December 2026). */
export const QUALITY_MARK = ["721310", "721420", "252321", "252329", "681011"];
/** Portland cement, white and other (PAI's notice to its importers, KWS GSO 1914/2010). */
export const PORTLAND_CEMENT = ["252321", "252329"];
/** Building blocks and bricks of cement or concrete, the white brick among them (PAI's notice of 24 April 2022). */
export const CONCRETE_BLOCKS = ["681011"];
/** Sanitary ware and taps that use water, as PAI's conformity list carries them: baths, basins, WC pans and cisterns of
 * plastics (3922.90), of porcelain and of other ceramics (6910), of iron or steel (7324.90), and taps (8481.80.90). */
export const WATER_FIXTURES = ["392290", "691010", "691090", "732490", "84818090"];
/** Organic surface-active agents and washing and cleaning preparations (3402, as PAI's conformity list carries it). */
export const DETERGENTS = ["3402"];
/** Water-pipe tobacco, mu'assel (2403.11). */
export const MUASSEL = ["240311"];
/** Telephones for satellite networks (Thuraya and the like): the tariff's own line (Customs Circular 22/2026). */
export const SATELLITE_PHONES = ["851714200000"];
/** The line a satellite internet terminal (Starlink and the like) is entered under, having none of its own: apparatus for
 * remote transmission or reception (Customs Circular 22/2026). Not the wireless modems and routers (8517.62.20.0003 and
 * 0004), which the tariff names as no satellite device (audit R3-2, I-56). */
export const SATELLITE_INTERNET_LINES = ["851762600000"];
/** Methanol (2905.11): only with the Ministry of Interior's and the Kuwait Fire Force's approval (Instruction 14/2023). */
export const METHANOL = ["290511"];
/** The residual aromatic monoamines (2921.49), where isopropylbenzylamine (MDA-19) falls (Customs Circular 21/2022). */
export const AROMATIC_AMINES = ["292149"];
/**
 * The tariff's subheadings that name a narcotic, a psychotropic or a precursor under international control by its own
 * words (WCO Harmonized System 2022, the subheadings made for the substances of the UN Conventions of 1961, 1971 and
 * 1988; their names as Kuwait's tariff gives them, read 30 December 2026): whatever agency the tariff line marks, the
 * goods need the Ministry of Health's import permit before they ship (Law 159/2025; MOH Decision 340/2025, Art. 3 and
 * 7). Kuwait's own schedules of Law 159/2025 are not in the corpus yet: substances they add under a general line (a
 * new psychoactive substance under 2933.39) the importer answers when opening the file. Precursors of Table II that
 * are common solvents (acetone, toluene, ethyl ether, methyl ethyl ketone, hydrochloric and sulphuric acids) are left
 * out: their lines are general trade, and the schedules decide them. Audit 228 KRG-03.
 */
export const CONTROLLED_SUBSTANCES = [
  // plants and extracts: coca leaf, poppy straw, ephedra, opium
  "121130", "121140", "121150", "130211",
  // precursors named by the tariff: potassium permanganate, phenylacetone, acetic anhydride, phenylacetic acid,
  // anthranilic and N-acetylanthranilic acids, the safrole group and PMK, piperidine, ANPP and NPP
  "284161", "291431", "291524", "291634", "292243", "292423", "293291", "293292", "293293", "293294", "293332", "293336", "293337",
  // narcotics and psychotropics named by the tariff: dextropropoxyphene, methadone and amfepramone, tilidine, the
  // amfetamines, fenproporex, tetrahydrocannabinols, the fentanyls and pethidine group, barbiturates, methaqualone,
  // benzodiazepines, aminorex group, opium alkaloids, ephedrines, cathine, metamfetamine, the ergot alkaloids and
  // lysergic acid, cocaine
  "292214", "292231", "292244", "292146", "292630", "293295", "293333", "293334", "293353", "293354", "293355", "293391",
  "293491", "293492", "293911", "293941", "293942", "293943", "293944", "293945", "293961", "293962", "293963", "293972",
  // medicines containing ephedrine, pseudoephedrine or norephedrine
  "300341", "300342", "300343", "300441", "300442", "300443",
];
/**
 * Children's toys under the Gulf toys regulation (GSO BD-131704-01, Issue 2 of 8 May 2013, in force 1 January 2014):
 * every line of heading 9503 needs a GSO notified body's certificate for the model, or for the consignment where the
 * importer is not linked to the maker (Art. 18(2), Annex V), and the GCTS on the toy, the G-mark with its QR code (Art.
 * 6, 16). Game consoles and their controllers (9504.50) are not toys under it (Annex I, item 14). Audit 228 KRG-01.
 */
export const GC_TOYS = ["9503"];
/** The residual line of toys (9503.00.90 "other toys"), where magnetic bead toys fall (Customs Circular 24/2021). */
export const OTHER_TOYS = ["950300909999"];
/** Ethyl alcohol (22.07): Customs Circular 36/2021 (MOCI Administrative Decision 68/2021) bars factories, companies and every body concerned from importing it. */
export const ETHANOL = ["2207"];
/** Tobacco seed for sowing: the residual line of seeds for sowing (Law 15/1995 Art. 1 bars tobacco seed only; audit CR9-004). */
export const TOBACCO_SEED = ["120999"];
/** Sports exhausts: the silencers, exhaust pipes and sound amplifiers for the cars of 87.03 (MOCI Resolution 76/2022 Art.
 * 1; the owner, OD-60), not the tractors', buses' or lorries'. */
export const CAR_EXHAUSTS = ["870892100003", "870892100006", "870892100007", "870892200003", "870892200006"];
/** High-risk food by its kind (Resolution 6/2023, Art. 1: high-protein food that may carry pathogens, such as meat of all
 * kinds and their products, birds, poultry, fish, dairy and their products). Eggs (04.07, 04.08) fit the definition; honey
 * (04.09) and insects (04.10) do not. The requirement and PAFN's desk both read this list (audit FG-106). */
export const HIGH_RISK = ["02", "03", "0401", "0402", "0403", "0404", "0405", "0406", "0407", "0408", "1601", "1602", "1603", "1604", "1605"];
/**
 * Chilled and frozen food: the goods PAFN asks temperature records of the journey for (Resolution 6/2023, Art. 1, 18.9).
 * The food lines the tariff itself names chilled or frozen, worked out by scripts/regulation/cold_chain.py: meat and
 * fish as their headings put them, the frozen headings, and elsewhere the lines whose own text says chilled or frozen.
 */
export const COLD_CHAIN = ["0201", "0202", "0203", "0204", "0205", "0206", "0207", "0208", "0302", "0303", "0304", "030611", "030612", "030614", "030615", "030616", "030617", "030619", "030631000004", "030632000004", "030633000004", "030634000004", "030635000004", "030636000004", "030711000002", "030712", "030721000002", "030722", "030731000002", "030732", "030742000002", "030743", "030751000002", "030752", "030760000002", "030760000003", "030771000014", "030771000053", "030772", "030781000002", "030782000002", "030783", "030784", "030791000004", "030792", "030811000003", "030812", "030821000002", "030822", "030830000002", "030830000004", "05040011", "05040012", "05040021", "05040022", "05040031", "05040032", "0710", "0811", "121293000002", "1602390000", "19021120", "19021920", "2004", "200911", "2105"];
/** Fish and shrimp: PAAF's import permit with the food (PAFN arrival list, item 15). */
export const FISH_SHRIMP = ["0302", "0303", "0304", "0306"];
/** Ground red pepper: a certificate that it is free of Sudan I and Para red (PAFN arrival list, item 16). */
export const GROUND_PEPPER = ["090422"];
/** Caviar: the export approval of the country of origin (PAFN arrival list, item 17). */
export const CAVIAR = ["160431"];

/** Live animals, fish and insects included: the GCC Veterinary Quarantine Law's "animal" (Law 2/2013, Art. 1). */
export const LIVE_ANIMALS = ["01", "0301"];
/** Animal feed: a veterinary health certificate whatever its origin (Law 2/2013, Art. 1, 22). */
export const ANIMAL_FEED = ["2309"];
/**
 * Goods for sowing, where the tariff words them so ("للبذار", "تقاوي"): seed, not food, the Food Law's "food" being for
 * human consumption (Law 112/2013, Art. 1). A guard holds the list to the tariff's words (law-goods.test.ts).
 */
export const FOR_SOWING = ["070110", "07031012", "07133110", "07133210", "07133310", "07133410", "07133510", "07133910", "071340000001", "071360000001", "071390100001", "120110", "120230", "120721"];
/**
 * Headings the tariff names PAFN on whose goods no one eats, drinks or chews (the Food Law's "food", Law 112/2013, Art. 1):
 * tobacco (the Ministry of Health's, Customs Instruction 26/2026), synthetic tanning substances, artificial waxes,
 * chemical products not elsewhere specified, chemical wood pulp.
 */
export const NOT_FOOD = ["24", "3202", "3404", "3824", "4706"];
/** Honey bees: a health certificate that they are free of every bee pest (GCC Agricultural Quarantine Law, Art. 16). */
export const BEES = ["010641"];
/**
 * Pesticides: the GCC Pesticides Law's "pesticide" (Law 21/2009, Art. 2) by the tariff's codes: insecticides,
 * rodenticides, fungicides, herbicides, plant-growth regulators and the pesticides named on their own, not the
 * disinfectants of 3808.94.
 */
export const PESTICIDES = ["38085", "38086", "380891", "380892", "380893", "380899"];
/**
 * Chemical products (HS Section VI, chapters 28 to 38): not plants, plant products or articles that can harbour pests
 * (GCC Agricultural Quarantine Law, Art. 2), so no phytosanitary certificate; natural fertilisers (3101) are, and
 * untreated ones may not enter at all (Art. 20).
 */
export const CHEMICAL_PRODUCTS = ["28", "29", "30", "31", "32", "33", "34", "35", "36", "37", "38"];
export const NATURAL_FERTILISERS = ["3101"];
/** Peat used as agricultural soil: soil may not enter untreated and unsterilised (GCC Agricultural Quarantine Law, Art. 20). */
export const SOIL = ["2703"];
/**
 * The wild animals the veterinary quarantine regulation bars except for licensed scientific bodies, zoos, exhibitions
 * and circuses (Decree 151/2015, Art. 4), by the lines the tariff names them on: primates; the dangerous carnivores it
 * names or that are like them (lions, tigers, leopards, hyenas, bears, wolves, crocodiles); and snakes, barred where
 * venomous or constricting. Endangered species (CITES, IUCN) and the snakes the bar covers are PAAF's to identify.
 */
export const BARRED_ANIMALS = ["010611", "010619900004", "010619900005", "010619900006", "010619900007", "010619900011", "010619900014", "010619900015", "010620000001", "010620000004"];

/**
 * Waste that may be hazardous, which Kuwait bars from import outright (Environment Protection Law 42/2014, Art. 27):
 * slag, ash and residues of metals and of municipal waste incineration, waste oils, waste pharmaceuticals, the chemical
 * industries' wastes (municipal, clinical, solvents, pickling liquors and the rest) and electrical and electronic waste
 * and scrap. Whether a consignment is hazardous turns on its properties (Art. 1: toxic, corrosive, flammable, explosive),
 * which the Environment Public Authority decides.
 */
export const HAZARDOUS_WASTE = ["2620", "262110", "271091", "271099", "300692", "3825", "8549"];

/**
 * The goods on List (2) of the Gulf low-voltage regulation (GSO BD-142004-01, TC143307-01), by the codes they have in
 * Kuwait's tariff: a Gulf type-examination certificate from a GSO notified body, and the G-mark on the product, before
 * they are placed on the market. Domestic fans only (not those for vehicles or machinery).
 */
export const GMARK_LIST2 = [
  "841451", "8414591", // domestic electrical fans
  "84181000", "84182100", "84182900", "84183000", "84184000", // refrigerators and freezers
  "84211200", "84501100", "84501200", "84501900", // clothes dryers and washing machines
  "85094000", "85167200", "85163100", "85163200", "85163300", "85162910", // kitchen and hair appliances, toasters, heaters
  "85165000", "85166000", "85161010", "85164000", // microwaves, ovens and cookers, water heaters, irons
  "85444221", "85444229", "85366910", "85366920", "85369091", "85044013", // plugs, sockets, adaptors, cord sets, chargers
  // (category 12's chargers as Kuwait's 2025 tariff splits them: for mobile phones and tablets, and for laptop computers;
  // the list's 8504.40.13 is now chargers for dry batteries alone. Audit DOP-09)
  "85044011", "85044012",
  "84151010", "84151020", // air conditioners
];

/**
 * Asbestos and every product made with it (Ministerial Decree 26/1995, Art. 2 and its table): raw asbestos (25.24),
 * asbestos-cement (68.11, in HS 2022 the lines containing asbestos, 6811.40), asbestos fibres and their articles (68.12),
 * and friction material containing asbestos (6813.20), a material asbestos goes into the making of (Art. 2(d)); the
 * table's page after 68.12 isn't in FAOLEX's copy.
 */
export const ASBESTOS = ["2524", "681140", "68128", "68129", "681320"];
/**
 * The pesticides that contain a substance of the Rotterdam or Stockholm conventions: HS 2022's subheadings 3808.52 and
 * 3808.59, which Subheading Note 1 to Chapter 38 defines by those substances.
 */
export const CONVENTION_PESTICIDES = ["380852", "380859"];
/** Worked ivory and the articles of it the tariff names on a line of their own (raw ivory, 0507.10, the tariff bars). */
export const IVORY = ["960110", "660200100006", "82119120", "960610000002"];
/** Fireworks, signalling flares, rain rockets and the other pyrotechnic articles of heading 36.04. */
export const FIREWORKS = ["3604"];
/**
 * Unmanned aircraft, heading 88.06 of HS 2022, which Decree-Law 89/2026 (Art. 12) puts under the Civil Aviation
 * Authority's permit and the Interior Ministry's approval. Their parts share 88.07 with every other aircraft's, so only
 * whole drones are named here.
 */
export const DRONES = ["8806"];
/** telephones for cellular networks: smartphones and the other mobiles (8517.13, 8517.14.10), the terminals CITRA's
 * Decision 297/2023 is about; not satellite telephones (8517.14.20) */
export const CELLULAR_PHONES = ["851713", "85171410"];
/** Cinematographic projectors and their parts (9007.20, 9007.92, 90.08): the Media Law needs the Ministry's approval to import a cinema's
 * equipment (Decree-Law 102/2026, Art. 50); a code can't tell a cinema's from another, so it is shown, not asked. */
export const CINEMA_EQUIPMENT = ["900720", "900792", "9008"];
/**
 * The vehicles MOCI Resolution 59/2010 bars more than ten years past their year of manufacture: motor vehicles for
 * people and for goods, special-purpose motor vehicles, and motorcycles with a combustion engine.
 */
export const VEHICLES = ["8702", "8703", "8704", "8705", "87111", "87112", "87113", "87114", "87115"];
/**
 * KUCAS Group III: new tyres and motor vehicles (buses, cars, goods vehicles, special-purpose vehicles, motorcycles). PAI
 * clears them under its local procedure at the port, with no technical inspection report from abroad (SGS's KUCAS data
 * sheet, 26 June 2026); new vehicles holding a GCC Conformity Certificate are exempt from KUCAS (its guidelines, §D).
 */
export const KUCAS_GROUP_III = ["4011", "8702", "8703", "8704", "8705", "8711"];
/** Tobacco and nicotine products (chapter 24) and the electronic smoking devices of 8543.40: MOH Decision 237/2026. */
export const TOBACCO_NICOTINE = ["24", "854340"];
/** Nicotine pouches and the other nicotine products taken orally or through a mucous membrane, outside the cessation
 * aids Kuwait's tariff lists apart: MOH Decision 237/2026 bans importing them unless registered as a medicine (Art. 3(1)). */
export const NICOTINE_ORAL = ["240491300000", "240491990000", "240499900000"];
/** The 53 lines customs releases only on the Ministry of Health's Occupational Health Department's release through the
 * customs system: raw and manufactured tobacco, water-pipe tobacco, nicotine products, e-cigarettes and their liquids
 * (Customs Instruction 26/2026 of 28 July 2026, its list pp.3–5, replacing the earlier lists; research of 5 December 2026) */
export const MOH_OH_RELEASE = ["240110100000", "240110200000", "240110300000", "240110400000", "240110900000", "240120100000", "240120200000", "240120300000", "240120400000", "240120500000", "240120900000", "240130100000", "240130910000", "240130920000", "240130990000", "240210100000", "240210200000", "240220000000", "240290100000", "240290200000", "240311000000", "240319100000", "240319200000", "240319300000", "240319400000", "240319900000", "240391000000", "240399100000", "240399210000", "240399220000", "240399290000", "240399300000", "240399400000", "240399500000", "240399900000", "240411100000", "240411900000", "240412110000", "240412120000", "240412210000", "240412220000", "240412310000", "240412320000", "240419000000", "240491300000", "240491990000", "240492990000", "240499900000", "382499999999", "854340100000", "854340200000", "854340300000", "854340900000"];

/** Medical devices, supplies and consumables (Resolution 340/2025, Art. 4 second, Art. 5): the Ministry of Health's
 * test plan and its desk read the same list. */
export const MEDICAL_DEVICES = ["3005", "3006", "9018", "9019", "9020", "9021", "9022", "9402"];
