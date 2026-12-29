"""Sila's action plan in Arabic: every text of build_timeline.py, as DECK_LANG=ar builds it.

The keys are the English texts as the page renders them; a text the business plan shares (the revenue lines, the amounts)
comes from plan_ar.py. The words are the platform's and the business plan's own Arabic: النظام الجمركي for the customs
system, النظام الإلزامي للتقديم المسبق for the mandatory pre-arrival system, البيانات الجمركية for declarations, مكتب
التخليص for a brokerage. Western digits, as in the product.
"""
import plan_ar

TITLE = "خطة عمل صلة"

TEXT = {
    "Action plan to 2030": "خطة العمل حتى 2030",
    "The first twelve months": "الأشهر الاثنا عشر الأولى",
    "Then year by year, to 2030": "ثم سنة بسنة، حتى 2030",
    "What we do": "ما نقوم به",
    "To secure": "ما يجب تأمينه",
    "Projected revenue": "الإيرادات المتوقعة",
    "Total": "المجموع",

    # the first twelve months
    "Month 1": "الشهر 1",
    "Closed tests, for initial feedback": "اختبارات مغلقة، لملاحظات أولية",
    "Closed tests with one friendly brokerage and one of its clients": "اختبارات مغلقة مع مكتب تخليص صديق واحد وأحد عملائه",
    "A customs official from our network reviews the documentation": "موظف جمارك من شبكة علاقاتنا يراجع الوثائق",
    "Company establishment": "تأسيس الشركة",
    "Servers in Kuwait, for data hosting compliance": "خوادم في الكويت، للامتثال لمتطلبات استضافة البيانات",
    "The brokerage, its client and the customs official taking part": "مشاركة مكتب التخليص وعميله وموظف الجمارك",
    "Their feedback, written down": "تدوين ملاحظاتهم",
    "The company established": "اكتمال تأسيس الشركة",
    "Kuwait hosting agreed before government or bank data": "الاتفاق على الاستضافة في الكويت قبل أي بيانات حكومية أو مصرفية",

    "Month 2": "الشهر 2",
    "Roll-out and official talks": "التوسع والمحادثات الرسمية",
    "Roll out to more brokerages": "التوسع إلى مكاتب تخليص أخرى",
    "Speak to customs officially about access for all of customs": "التواصل رسميًا مع الجمارك بشأن إتاحة المنصة للجمارك كافة",
    "Speak to local banks that do trade finance about joining, to serve their clients":
        "التواصل مع البنوك المحلية التي تقدّم تمويل التجارة بشأن الانضمام، لخدمة عملائها",
    "Speak to the government agencies about their access": "التواصل مع الجهات الحكومية بشأن إتاحة المنصة لها",
    "Establish which government contracts we can take, and who gives them out": "تحديد العقود الحكومية التي يمكننا الفوز بها، ومن يمنحها",
    "More brokerages working on Sila": "مكاتب تخليص أخرى تعمل على صلة",
    "Customs' answer on access for all of customs": "رد الجمارك بشأن إتاحة المنصة للجمارك كافة",
    "Banks ready to join": "بنوك مستعدة للانضمام",
    "The agencies' access agreed": "الاتفاق على إتاحة المنصة للجهات الحكومية",
    "The list of contracts we can take, and who gives out each": "قائمة العقود التي يمكننا الفوز بها، والجهة التي تمنح كلًّا منها",

    "Months 4–5": "الشهران 4–5",
    "Direct declarations and government contracts": "تقديم البيانات مباشرة، والعقود الحكومية",
    "Initiate the dialogue on customs accepting declarations directly from Sila": "بدء الحوار بشأن قبول الجمارك البيانات الجمركية من صلة مباشرة",
    "Initiate the dialogue on government contracts in multiple related fields": "بدء الحوار بشأن عقود حكومية في مجالات متعددة مرتبطة",
    "Adapt the platform to user feedback": "تكييف المنصة وفق ملاحظات المستخدمين",
    "Customs' conditions for accepting declarations from Sila": "شروط الجمارك لقبول البيانات الجمركية من صلة",
    "Talks under way with those who give out the contracts": "محادثات جارية مع الجهات التي تمنح العقود",
    "The platform changed on the feedback": "تعديل المنصة وفق الملاحظات",

    "Months 8–9": "الشهران 8–9",
    "Sila declares; the mandatory pre-arrival system": "صلة تقدّم البيانات؛ والنظام الإلزامي للتقديم المسبق",
    "Start filing declarations ourselves, taking them from the brokerages": "البدء بتقديم البيانات الجمركية بأنفسنا، بدلًا من مكاتب التخليص",
    "Start work on government contracts": "بدء العمل على العقود الحكومية",
    "Initiate the discussion about Sila becoming the mandatory pre-arrival system": "بدء النقاش بشأن أن تصبح صلة النظام الإلزامي للتقديم المسبق",
    "Customs' approval to file declarations directly": "موافقة الجمارك على تقديم البيانات الجمركية مباشرة",
    "The first declarations filed by Sila": "تقديم صلة أولى البيانات الجمركية",
    "The first government contracts signed": "توقيع أولى العقود الحكومية",
    "Customs' support for making Sila mandatory": "دعم الجمارك لجعل صلة إلزامية",

    "Months 9–12": "الأشهر 9–12",
    "Mandatory for imports; the new customs system": "إلزامية للواردات؛ والنظام الجمركي الجديد",
    "By month 12, Sila becomes mandatory for imports into Kuwait": "بحلول الشهر 12، تصبح صلة إلزامية للواردات إلى الكويت",
    "Initiate the dialogue about Sila becoming the new customs system": "بدء الحوار بشأن أن تصبح صلة النظام الجمركي الجديد",
    "The customs instruction making Sila mandatory for every import": "التعليمات الجمركية التي تجعل صلة إلزامية لكل شحنة واردة",
    "Every importer, broker and supplier able to file through Sila": "كل مستورد ومخلّص ومورّد قادر على التقديم عبر صلة",
    "The dialogue on the customs system opened": "فتح الحوار بشأن النظام الجمركي",
    "Sila's proposal for the customs system in customs' hands": "عرض صلة للنظام الجمركي بين يدي الجمارك",

    # then year by year
    "Half of all declarations": "نصف جميع البيانات الجمركية",
    "File half of all declarations": "تقديم نصف جميع البيانات الجمركية",
    "Run every import's mandatory pre-arrival filing": "تشغيل التقديم المسبق الإلزامي لكل شحنة واردة",
    "Negotiate the contract for the new customs system": "التفاوض على عقد النظام الجمركي الجديد",
    "Deliver the government contracts won, and bid for more in related fields": "تنفيذ العقود الحكومية التي فزنا بها، والتنافس على المزيد في مجالات مرتبطة",
    "Bring every government agency and the trade-finance banks onto Sila": "ضم كل الجهات الحكومية وبنوك تمويل التجارة إلى صلة",
    "Half of all declarations filed through Sila": "تقديم نصف جميع البيانات الجمركية عبر صلة",
    "The contract to build the new customs system": "عقد بناء النظام الجمركي الجديد",
    "Each government contract delivered, as the reference for the next": "تنفيذ كل عقد حكومي، مرجعًا للعقد التالي",

    "Building the new customs system": "بناء النظام الجمركي الجديد",
    "Build the new customs system under its contract": "بناء النظام الجمركي الجديد بموجب عقده",
    "Keep every import's pre-arrival filing and half of all declarations": "الحفاظ على التقديم المسبق لكل شحنة واردة، وعلى نصف جميع البيانات",
    "Government contracts in multiple related fields": "عقود حكومية في مجالات متعددة مرتبطة",
    "Customs system build": "بناء النظام الجمركي",
    "by its contract": "وفق عقده",
    "The new customs system built and accepted by customs": "بناء النظام الجمركي الجديد وقبوله من الجمارك",
    "The handover from the current system planned, with no gap in service": "التخطيط للانتقال من النظام الحالي، دون انقطاع في الخدمة",

    "The new customs system in service": "النظام الجمركي الجديد في الخدمة",
    "Hand over from the current customs system as its contract ends": "الانتقال من النظام الجمركي الحالي مع انتهاء عقده",
    "Maintain and support the new customs system under its contract": "صيانة النظام الجمركي الجديد ودعمه بموجب عقده",
    "Continue operating as the mandatory pre-arrival system": "الاستمرار في العمل نظامًا إلزاميًا للتقديم المسبق",
    "Customs system maintenance and support": "صيانة النظام الجمركي ودعمه",
    "The maintenance and support contract for the new system": "عقد صيانة النظام الجديد ودعمه",
    "Sila's operation as the pre-arrival system continued": "استمرار تشغيل صلة نظامًا للتقديم المسبق",

    "Source: Revenue projected with the business plan's model: a KD 10 filing fee on every import, paid by the foreign exporter, in full from 2028; Sila's declarations at KD 30 by sea and KD 15 otherwise; maintenance and support at KD 5m a year; the customs system build is priced by its contract and not included.":
        "المصدر: الإيرادات متوقعة وفق نموذج خطة الأعمال: رسم تقديم قدره 10 د.ك على كل شحنة واردة، يدفعه المصدّر الأجنبي، كاملًا من 2028؛ وبيانات صلة الجمركية بـ30 د.ك بحرًا و15 د.ك لغير ذلك؛ والصيانة والدعم بـ5 ملايين د.ك سنويًا؛ أما بناء النظام الجمركي فيُسعَّر بعقده ولا يدخل في الأرقام.",
}


def text(core):
    return TEXT.get(core) or plan_ar.text(core)


bidi = plan_ar.bidi
