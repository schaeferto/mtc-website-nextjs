import "../globals.css";
import { PiEnvelopeLight } from "react-icons/pi";
import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function Join({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Join");
  return (
    <div className={"first-content px-12 pt-12 flex justify-center mb-16"}>
      <div className={"flex flex-col md:max-w-3xl text-center md:text-left"}>
        <h1 className={"text-2xl font-bold text-center mb-8"}>
          {t("title")}
        </h1>
        <div className={"flex flex-col gap-8"}>
          <p>
            {t.rich("intro", {
              b: (chunks) => <span className={"font-bold"}>{chunks}</span>,
            })}
          </p>

          {/* training section */}
          <h1 className={"my-8 text-3xl font-bold uppercase text-center"}>
            {t("trainingTimes")}
          </h1>
          <div className={"text-center"}>
            {t("trainingIntro")}
          </div>

          <div className={"my-8 grid grid-cols-1 gap-4 text-center"}>
            <div>
              <h2 className={"text-xl font-medium"}>{t("swimming")}</h2>
              <div>{t("swimTimes1")}</div>
              <div>{t("swimTimes2")}</div>
            </div>
            <div>
              <h2 className={"text-xl font-medium"}>{t("running")}</h2>
              <div>{t("runTimes")}</div>
            </div>
          </div>

          {/* button for applying to test training */}
          <div className="flex flex-col items-center py-8">
            <Link href="/apply-training">
              <button className="bg-mtc-yellow py-3 px-8 text-xl rounded-full text-black max-w-[500px] font-medium">
                {t("applyButton")}
              </button>
            </Link>
            <p className="text-sm text-gray-400 mt-4 text-center max-w-lg">
              {t("applyHint")}
            </p>
          </div>
          <div
            className={
              "flex flex-col md:flex-row gap-12 items-center justify-center"
            }
          >
            <div className={"flex flex-col"}>
              <p>Munich Triathlon Club e.V.</p>
              <p>Schinkelstraße 43</p>
              <p>80805 München</p>
            </div>
            <div className={"flex gap-2 items-center"}>
              <PiEnvelopeLight size={25}></PiEnvelopeLight>
              <Link href={"mailto:munichtriathlonclub@gmail.com"}>
                <div>munichtriathlonclub@gmail.com</div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
