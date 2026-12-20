import Image from "next/image";
import logo from "@/public/logo-rounded.svg";
import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function Datenschutz({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Privacy");
  const rich = { b: (chunks: React.ReactNode) => <strong>{chunks}</strong> };

  return (
    <div
      className={"bg-mtc-background flex-col flex first-content items-center"}
    >
      <div className="text-mtc-black flex flex-col items-center max-w-4xl px-8">
        <div className={"mt-8 font-bold text-xl text-center"}>
          {t("title")}
        </div>
        <div className={"text-xl text-center"}>Munich Triathlon Club e.V.</div>
        {t.has("translationNote") && (
          <p className="mt-4 text-sm italic text-center">
            {t("translationNote")}
          </p>
        )}

        <div className={"mt-8 text-left w-full space-y-6"}>
          <section>
            <h2 className="font-bold text-lg mb-2">{t("s1Title")}</h2>
            <p>
              <strong>Munich Triathlon Club e.V.</strong>
              <br />
              {t("s1Represented")}
              <br />
              Schinkelstraße 43
              <br />
              80805 München
              <br />
              {t("s1Email")}
            </p>
          </section>

          <section>
            <h2 className="font-bold text-lg mb-2">{t("s2Title")}</h2>
            <p>{t("s2Text")}</p>
          </section>

          <section>
            <h2 className="font-bold text-lg mb-2">{t("s3Title")}</h2>
            <p>{t("s3Text")}</p>
            <ul className="list-disc ml-6 mt-2 space-y-1">
              <li>{t("s3Ip")}</li>
              <li>{t("s3Browser")}</li>
              <li>{t("s3Os")}</li>
              <li>{t("s3Referrer")}</li>
              <li>{t("s3Time")}</li>
            </ul>
            <p className="mt-2">{t("s3Note")}</p>
          </section>

          <section>
            <h2 className="font-bold text-lg mb-2">{t("s4Title")}</h2>
            <p>{t("s4Text")}</p>
          </section>

          <section>
            <h2 className="font-bold text-lg mb-2">{t("s5Title")}</h2>
            <p>{t("s5Text")}</p>
            <p className="mt-2">{t.rich("s5Purpose", rich)}</p>
            <p className="mt-2">{t.rich("s5Legal", rich)}</p>
            <p className="mt-2">{t.rich("s5Resend", rich)}</p>
          </section>

          <section>
            <h2 className="font-bold text-lg mb-2">{t("s6Title")}</h2>
            <p>{t("s6Text")}</p>
            <p className="mt-2">{t("s1Email")}</p>
          </section>

          <section>
            <h2 className="font-bold text-lg mb-2">{t("s7Title")}</h2>
            <p>{t("s7Text")}</p>
          </section>

          <section>
            <h2 className="font-bold text-lg mb-2">{t("s8Title")}</h2>
            <p>{t("s8Text")}</p>
          </section>
        </div>
      </div>
      <Image width={120} src={logo} alt="Logo" className={"my-32"} />
    </div>
  );
}
