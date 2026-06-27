import { setRequestLocale } from "next-intl/server";
import { ComingSoon } from "@/components/coming-soon";

export default async function MailRoutingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <ComingSoon toolKey="mailRouting" />;
}
