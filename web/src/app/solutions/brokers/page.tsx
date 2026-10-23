"use client";
import { FileOutput, Inbox, Landmark, PackageCheck, PenLine, UserCheck } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/** Solutions: customs brokers. */
export default function Brokers() {
  const tx = useTx();
  return (
    <SolutionPage scene="desk"
      title={tx("Declare faster, with every value already checked", "قدّموا بياناتكم بسرعة أكبر، وكل قيمة فيها مفحوصة مسبقاً")}
      sub={tx("Your clients, their suppliers and forwarders submit into one file per shipment, and each document is checked before you declare.",
        "يقدّم عملاؤكم ومورّدوهم ووكلاء الشحن مستنداتهم في ملف واحد لكل شحنة، ويُفحص كل مستند قبل أن تقدّم البيان.")}
      action={{ href: "/register/?kind=broker", label: tx("Register your brokerage", "سجّلوا مكتب التخليص") }}
      items={[
        { icon: Inbox, title: tx("Every client on one desk", "كل العملاء في مكتب واحد"), line: tx("What each file is waiting for and who owes it, the urgent ones first.", "ما ينتظره كل ملف ومن المسؤول عنه، والعاجل أولاً.") },
        { icon: FileOutput, title: tx("A ready declaration sheet", "ورقة بيان جاهزة"), line: tx("Every value from a checked document, in the customs system's order.", "كل قيمة من مستند مفحوص، بترتيب النظام الجمركي.") },
        { icon: PenLine, title: tx("The licensed broker approves", "يعتمد المخلّص المرخّص"), line: tx("Anyone on the team prepares; a licensed broker approves and signs.", "يُعدّ البيانَ أيُّ عضو في الفريق، ويعتمده المخلّص المرخّص ويوقّعه.") },
        { icon: PackageCheck, title: tx("A filing package", "ملف تقديم"), line: tx("The check report and every document in one PDF customs can verify.", "تقرير الفحص وكل المستندات في ملف PDF واحد تتحقق منه الجمارك.") },
        { icon: UserCheck, title: tx("Appointments in Sila", "التفويض في صلة"), line: tx("Clients appoint you electronically, and you accept or decline each one.", "يفوّضكم العملاء إلكترونياً، وتقبلون كل تفويض أو تعتذرون عنه.") },
        { icon: Landmark, title: tx("You remain the declarant", "تبقون أنتم مقدّم البيان"), line: tx("You file in the customs system as today; Sila never files for you.", "تقدّمون البيان في النظام الجمركي كما تفعلون اليوم، ولا تقدّمه صلة نيابة عنكم.") },
      ]}
      end={{ title: tx("Bring your client files into Sila", "انقلوا ملفات عملائكم إلى صلة"), sub: tx("Start with one client file.", "ابدأوا بملف عميل واحد.") }} />
  );
}
