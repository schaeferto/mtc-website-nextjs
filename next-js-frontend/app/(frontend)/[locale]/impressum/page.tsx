import Image from "next/image";
import logo from "@/public/logo-rounded.svg";
import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function Impressum({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Imprint");
  return (
    <div
      className={"bg-mtc-background flex-col flex first-content items-center"}
    >
      <div className="text-mtc-black flex flex-col items-center">
        <div className={"mt-8 font-bold text-xl"}>{t("title")}</div>
        <div className={"text-xl"}>Munich Triathlon Club e.V.</div>
        <div className={"mt-8"}>
          <p>
            <span className={"font-bold"}>{t("email")}</span>{" "}
            munichtriathlonclub@gmail.com
          </p>
          <p className={"font-bold mt-8"}>{t("chair")}</p>
          <p>Valentin Müller</p>
          <p className={"font-bold mt-2 mb-1"}>{t("address")}</p>
          <p>Schinkelstraße 43</p>
          <p>80805, München</p>
        </div>
      </div>
      <Image width={120} src={logo} alt="Logo" className={"mt-32"} />
    </div>
  );
}
