# Sila's Arabic trade terms

The Arabic Sila uses for each trade term, and where it comes from. Every screen, notice, e-mail and PDF uses these and
no other. Kuwaiti law first, then the ICC rules and conventions Kuwait applies, then KGAC's own usage. A term marked
"to confirm" has no Kuwaiti source in the repo yet; a pilot broker's word settles it.

## Transport documents

| English | Arabic | Source |
|---|---|---|
| Bill of lading | سند الشحن | Kuwait Maritime Law (Decree-Law 28/1980) Arts. 176–185; Commercial Code (Decree-Law 68/1980) on CIF sales. Neither law uses "بوليصة", which is the insurance-policy word |
| Electronic bill of lading (eBL) | سند الشحن الإلكتروني | As above, electronic |
| House bill of lading · master bill | سند الشحن الفرعي · سند الشحن الرئيسي | As above |
| Charter party bill of lading | سند الشحن الصادر بموجب مشارطة الإيجار | Maritime Law ("مشارطة الإيجار"); UCP 600 Art. 22 |
| Multimodal bill of lading (FIATA FBL) | سند الشحن متعدد الوسائط | UCP 600 Art. 19 |
| Sea waybill | مستند الشحن البحري غير القابل للتداول | UCP 600 Art. 21 (not a document of title, so not "سند") |
| Air waybill | وثيقة الشحن الجوي | Montreal Convention 1999, Arabic text (to confirm against KGAC usage) |
| Road consignment note (CMR) | سند النقل البري | To confirm |
| Transport document | مستند النقل | UCP 600 Arts. 19–25 (the Commercial Code says وثيقة النقل) |
| Delivery order | إذن التسليم | Maritime Law Art. 184 ("اذون التسليم") |
| Holder (of a bill) | الحامل | Maritime Law Art. 184 ("للحامل"); not "الحائز", which the law keeps for a ship's possessor |
| Endorsement · to endorse | التظهير · ظهّر | Maritime Law; Commercial Code |
| Telex release | الإفراج البرقي | Practice |

## Insurance

| English | Arabic | Source |
|---|---|---|
| Insurance policy | وثيقة التأمين | Commercial Code 68/1980 (CIF sale) |
| Insurance certificate | شهادة التأمين | Commercial Code ("شهادة تقوم مقامها") |

## Banks

| English | Arabic | Source |
|---|---|---|
| Letter of credit | الاعتماد المستندي | UCP 600 |
| Issuing bank · nominated bank · confirming bank | البنك المُصدِر · البنك المسمّى · البنك المعزِّز | UCP 600 Art. 2 |
| Documentary collection | التحصيل المستندي | URC 522 |
| Remitting bank · collecting bank · presenting bank | البنك المرسِل · البنك المحصِّل · البنك المقدِّم | URC 522 Art. 3 ("المحوِّل" is UCP 600's transferring bank) |
| Bill of exchange (draft) | الكمبيالة | Commercial Code 68/1980 |
| Trust receipt | إيصال الأمانة | Kuwaiti banks' usage |
| Discrepancy · waiver | عدم المطابقة · التنازل | UCP 600 Art. 16 |

## Customs

| English | Arabic | Source |
|---|---|---|
| Customs declaration · temporary declaration number | البيان الجمركي · رقم البيان المؤقت | KGAC |
| Licensed customs broker | المخلّص الجمركي المرخّص | KGAC; GCC unified guide ("المخلص الجمركي المفوض") |
| Under clearance (declared, not released) | قيد التخليص | Practice |
| Release | الإفراج | KGAC |
| Certificate of origin | شهادة المنشأ | GCC Common Customs Law |
| Commercial invoice · packing list · proforma invoice | الفاتورة التجارية · قائمة التعبئة · الفاتورة المبدئية | Practice |

## Screens

One Arabic name for each thing a screen names, never one word for two (screen-words.test.ts).

| English | Arabic | Where |
|---|---|---|
| Desk (a brokerage's first page) | الرئيسية | The navigation, as the trade workspace's "Home"; the brokerage's own section beside it is "Office", المكتب |
| API keys | مفاتيح الواجهة البرمجية | The account page, the mails, the revoke line |

## Style

Modern Standard Arabic throughout: the trade's own terms above, no coined words, no classical turns. Arabic quoted from
a law, the tariff or a body's own text stays exactly as the source has it.

- **Address:** the formal plural, everywhere a screen, e-mail or button speaks to someone: "اختاروا", "سجّلوا الدخول",
  "نسيتم كلمة المرور؟", "حدّثوا", "املؤوا", "تحققوا"; never the singular ("اختر", "سجّل"), never both in one phrase
  ("سجّل شركتكم"). A navigation label is a noun: "التحقق من مستند".
- **Agreement:** سند الشحن and مستند الشحن البحري are masculine (يصدره، حامله، يُسلَّم); a certificate (شهادة), a policy
  (وثيقة) and وثيقة الشحن الجوي feminine. A verb before a company's name can't know its gender ("شركة نور" or "المرقاب"):
  write "العميل" or "المورد" as the subject, or a noun phrase. After the name, no verb at all: put the verb first.
  Customs and the agencies are feminine by name (الجمارك، الهيئة، الوزارة). server/test/msg-catalogue.test.ts checks
  every catalogue entry for this.
  Nothing after the name agrees with it either: not a verb behind a particle ("ما دام {importer} قد يسدّد"), not a
  second verb or a pronoun in the clause it is the subject of ("يدفع {org} رسم هذا الملف من حسابه"), not its own thing
  said with a pronoun ("لصالح {seller} بناءً على تعليماته"). Say the part it plays before the name, and agree with that
  ("يدفع العميل {org} رسم هذا الملف من حسابه", "ما دام بوسع المستورد {importer} السداد", "دعاكم المخلّص {broker}"), or
  in code with `role: true` where the file names its part; or word it so nothing points back ("أُغلق حساب {org} في
  صلة"). Sila does not guess a company's gender from its name (audit A to Z, C7: t2-17, t4-12, t1-15, 22 December): a
  name may open on شركة, on بنك or on nothing that tells, and the owner's rule is that no verb agrees with a company's
  name. A bank is masculine by name (بنك، مصرف، بيت التمويل).
  A paper's validity agrees with the paper: "السجل التجاري ساري حتى …"، "اعتماد التوقيع ساري"، "رخصة الاستيراد سارية"؛ run
  out, "منتهٍ" or "منتهية" (audit t1-09). The issuers of a Kuwaiti company's papers are named by their own Arabic names
  from one table (parties.ts PAPER_ISSUER): وزارة التجارة والصناعة، الهيئة العامة للقوى العاملة (the signature
  authorization; no longer وزارة الشؤون الاجتماعية)، غرفة تجارة وصناعة الكويت، الإدارة العامة للجمارك (audit t1-10).
- **Numbers:** 3 to 10 take the plural (7 أيام، 3 ملفات), 11 and over the singular accusative (14 يوماً); a counted
  object takes its case ("كشفت الفحوص عن مشكلتين"); "and N more" names what is counted ("وملفان آخران", "وصنف آخر").
- **Money:** the figure, then the currency's Arabic name, as Kuwaiti banks write it: "1,250.500 د.ك" (no stop after
  د.ك), "49,968 دولار أمريكي"، "3,166.40 يورو"؛ a currency with no Arabic name in the catalogue keeps its ISO code, after
  the figure. One formatter writes it (format.ts fmtMoney, fmtFils, fmtHomeAt; the names in msg-catalogue.ts
  money.currency); English keeps the code ahead of the figure, "USD 49,968" (audit ws2-24, ws3-07).
- **Punctuation:** the Arabic comma "،" and question mark "؟" in Arabic text.
- **Mixed scripts:** a reference (a file number, an e-mail address, a Latin company name) and someone's own words typed
  in another script are kept whole and in their own direction inside an Arabic sentence.
