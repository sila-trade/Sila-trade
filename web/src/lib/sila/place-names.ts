// The Arabic names of the trade's places by UN/LOCODE, apart from places.ts so the catalogue can say the terms of sale
// with them (catalog.ts termsWords) without importing the place lists.

/**
 * The Arabic names of the trade's main ports, airports and cities by UN/LOCODE, which publishes Latin names only: a place
 * picked or read by its code is named in Arabic on Arabic screens, never in Latin letters among Arabic words (run C5,
 * 14 December: "Dubai، الإمارات"). A place not listed keeps its name as UNECE writes it.
 */
export const PLACE_AR: Record<string, string> = {
  AEDXB: "دبي", AEJEA: "جبل علي", AEAUH: "أبوظبي", AESHJ: "الشارقة", AEKLF: "خورفكان", AEAJM: "عجمان",
  SAJED: "جدة", SADMM: "الدمام", SARUH: "الرياض", QADOH: "الدوحة", QAHMD: "ميناء حمد", OMSOH: "صحار", OMSLL: "صلالة", OMMCT: "مسقط",
  IQUQR: "أم قصر", IQBSR: "البصرة", JOAQJ: "العقبة", JOAMM: "عمّان", EGALY: "الإسكندرية", EGPSD: "بورسعيد", EGCAI: "القاهرة", EGSOK: "العين السخنة",
  TRIST: "إسطنبول", TRMER: "مرسين", TRIZM: "إزمير", INNSA: "نافا شيفا", INBOM: "مومباي", INMAA: "تشيناي", INMUN: "موندرا", INDEL: "دلهي", INCOK: "كوتشي",
  PKKHI: "كراتشي", PKBQM: "بن قاسم", LKCMB: "كولومبو", CNSHA: "شنغهاي", CNNGB: "نينغبو", CNSZX: "شنتشن", CNYTN: "يانتيان", CNCAN: "قوانغتشو",
  CNTAO: "تشينغداو", CNTSN: "تيانجين", CNXMN: "شيامن", CNDLC: "داليان", CNPEK: "بكين", HKHKG: "هونغ كونغ", SGSIN: "سنغافورة", MYPKG: "بورت كلانغ",
  THLCH: "لايم تشابانغ", THBKK: "بانكوك", VNSGN: "هو تشي منه", KRPUS: "بوسان", JPTYO: "طوكيو", JPYOK: "يوكوهاما", DEHAM: "هامبورغ", DEFRA: "فرانكفورت",
  NLRTM: "روتردام", NLAMS: "أمستردام", BEANR: "أنتويرب", GBLON: "لندن", GBFXT: "فيليكستو", FRMRS: "مرسيليا", FRPAR: "باريس", FRLEH: "لوهافر",
  ITGOA: "جنوة", ITMIL: "ميلانو", ESVLC: "فالنسيا", ESBCN: "برشلونة", USNYC: "نيويورك", USHOU: "هيوستن", USLAX: "لوس أنجلوس",
  // (the grain, ore and container ports a Kuwaiti importer buys through beyond the above: run C7, "Kwinana، أستراليا")
  AUKWI: "كوينانا", AUFRE: "فريمانتل", AUMEL: "ملبورن", AUSYD: "سيدني", AUBNE: "بريزبن", AUADL: "أديلايد", AUGEX: "جيلونغ", AUNTL: "نيوكاسل",
  AUPHE: "بورت هيدلاند", AUGLT: "غلادستون", NZAKL: "أوكلاند", BRSSZ: "سانتوس", BRPNG: "باراناغوا", ARROS: "روساريو", ARBUE: "بوينس آيرس",
  CAVAN: "فانكوفر", CAMTR: "مونتريال", USSEA: "سياتل", USSAV: "سافانا", USMSY: "نيو أورلينز", USLGB: "لونغ بيتش", USORF: "نورفولك",
  UAODS: "أوديسا", RUNVS: "نوفوروسيسك", ROCND: "كونستانتسا", GRPIR: "بيرايوس", ITSPE: "لا سبيتسيا", ESALG: "الجزيرة الخضراء", FRROU: "روان",
  ZADUR: "ديربان", KEMBA: "مومباسا", BDCGP: "شيتاغونغ", IDJKT: "جاكرتا", PHMNL: "مانيلا", TWKHH: "كاوهسيونغ", IRBND: "بندر عباس",
  BHKBS: "ميناء خليفة بن سلمان", SAJUB: "الجبيل", AEFJR: "الفجيرة", OMDQM: "الدقم", YEADE: "عدن", DJJIB: "جيبوتي",
  // (the airports fresh food flies from to Kuwait, Norway's salmon first: run C16, "Oslo، النرويج")
  NOOSL: "أوسلو", NOBGO: "بيرغن", NOAES: "أوليسوند", DKCPH: "كوبنهاغن", SEGOT: "غوتنبرغ", ISREY: "ريكيافيك", IEDUB: "دبلن",
  FRCDG: "باريس شارل ديغول", GBLHR: "لندن هيثرو", DEMUC: "ميونخ", CHZRH: "زيورخ", ATVIE: "فيينا",
};
