import mottoImage from "@/public/motto.jpg";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import {
  PiIdentificationCardLight,
  PiPersonSimpleRunLight,
} from "react-icons/pi";
import { NewsContent } from "@/app/(frontend)/[locale]/news/news-content";
import { Video } from "@/app/(frontend)/[locale]/video";
import { SectionLinks } from "@/app/(frontend)/[locale]/section-links";
import { getPublishedNews } from "@/lib/news";

const ScrollIndicator = () => {
  const t = useTranslations("Home");
  return (
    <div className="absolute bottom-20 md:bottom-8 left-0 right-0 z-20 flex flex-col items-center animate-bounce">
      <span className="text-white text-sm font-medium mb-2 tracking-wider">
        {t("scroll")}
      </span>
      <svg
        className="w-6 h-6 text-white"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M19 14l-7 7m0 0l-7-7m7 7V3"
        />
      </svg>
    </div>
  );
};

const Overlay = () => {
  const t = useTranslations("Home");
  return (
    <div
      className={"absolute h-full w-full flex flex-col items-center mt-6 z-10"}
    >
      <div className={"grow flex flex-col items-center"}>
        <div
          className={`text-[80px]  md:text-[140px] text-center text-white font-findel`}
        >
          M T C
        </div>
        <div
          className={`text-[30px] md:text-[60px] md:mt-0 mt-12 text-center text-white font-montserrat`}
        >
          Munich Triathlon Club
        </div>
        <div
          className={`md:text-3xl text-xl mt-16 md:w-full w-2/3 text-center text-white font-montserrat`}
        >
          {t("welcome")}
        </div>
      </div>
      <div className={"mb-60 mt-12"}>
        <Link href={"/join"}>
          <button
            className={
              "bg-mtc-yellow py-3 px-8 text-xl rounded-full font-medium"
            }
          >
            {t("joinNow")}
          </button>
        </Link>
      </div>
    </div>
  );
};

const Cover = () => {
  return (
    <div className={`relative first-content`}>
      <Overlay />
      <Video fileName={"header-2"} />
      <ScrollIndicator />
    </div>
  );
};

const Motto = () => {
  const t = useTranslations("Home");
  return (
    <div className="relative z-20 px-4 md:px-8 py-24">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          {/* Left side - Image */}
          <div className="lg:w-1/2">
            <Image
              src={mottoImage}
              alt={t("mottoImageAlt")}
              className="w-full h-[400px] lg:h-[500px] object-cover rounded-2xl shadow-lg"
            />
          </div>

          {/* Right side - Content */}
          <div className="lg:w-1/2 flex flex-col justify-center">
            <div className="mb-2">
              <span className="text-mtc-yellow font-handwritten text-4xl block rotate-[-2deg]">
                #biberfieber
              </span>
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4 text-mtc-black leading-tight">
              {t("mottoTitle")}
            </h2>
            <div className="w-16 h-1.5 bg-mtc-yellow rounded-full mb-6"></div>
            <div className="space-y-4 text-base text-gray-600 leading-relaxed">
              <p>{t("mottoP1")}</p>
              <p>{t("mottoP2")}</p>
              <p className="text-gray-500 italic">{t("mottoP3")}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Apply = () => {
  const t = useTranslations("Home");
  return (
    <div className={`bg-mtc-background text-mtc-black mb-16`}>
      <h1 className={"text-2xl md:text-4xl font-extrabold text-center"}>
        {t("interested")}
      </h1>
      <div
        className={
          "flex md:flex-row flex-col items-center justify-center gap-6 py-16"
        }
      >
        <Link href={"/apply-training"}>
          <div
            className={
              "flex border-b-2 border-mtc-yellow w-[320px] bg-white p-2 px-4 gap-4"
            }
          >
            <PiPersonSimpleRunLight size={46} />
            <div className={"flex flex-col justify-center"}>
              <div className={"font-bold"}>{t("trialTitle")}</div>
              <div className={"text-xs"}>{t("trialText")}</div>
            </div>
          </div>
        </Link>
        <Link href={"/join"}>
          <div
            className={
              "flex border-b-2 border-mtc-yellow w-[320px] bg-white p-2 px-4 gap-4"
            }
          >
            <PiIdentificationCardLight size={46} />
            <div className={"flex flex-col justify-center"}>
              <div className={"font-bold"}>{t("joinTitle")}</div>
              <div className={"text-xs"}>{t("joinText")}</div>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articles = await getPublishedNews(2, locale);
  return (
    <div>
      <Cover />
      <Motto />
      <SectionLinks />
      <NewsContent isShortVersion={true} articles={articles} />
      <Apply />
    </div>
  );
}
