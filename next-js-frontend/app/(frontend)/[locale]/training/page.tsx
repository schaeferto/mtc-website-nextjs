"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import training1 from "@/public/training_1.jpg";
import training2 from "@/public/training_2.jpg";
import training3 from "@/public/training_3.jpg";
import travel from "@/public/travel.jpg";
import swim from "@/public/swim.jpg";

export default function Training() {
  const t = useTranslations("Training");
  return (
    <div className={"first-content text-mtc-black flex justify-center"}>
      <div className={"flex flex-col items-center px-8 md:max-w-3xl"}>
        <h1 className={"text-center mt-8 mb-4 text-3xl font-bold uppercase"}>
          {t("title")}
        </h1>
        <div className={"text-center mb-4"}>
          <p>{t("intro1")}</p>
          <p>{t("intro2")}</p>
          <p>{t("intro3")}</p>
        </div>
        <div className={"grid grid-cols-3 gap-2 items-center my-8"}>
          <Image src={training1} alt={t("swim")}></Image>
          <Image src={training2} alt={t("bike")}></Image>
          <Image src={training3} alt={t("run")} className={""}></Image>
        </div>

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

        {/*{calender}*/}

        <div className={"w-full"}>
          <hr className={"m-8 border-mtc-black"} />
        </div>

        <div className={"my-8"}>
          <h1 className={"mb-4 text-3xl font-bold uppercase text-center"}>
            {t("trialTitle")}
          </h1>
          <div className={"text-center"}>
            {t("trialText")}
          </div>
        </div>

        <div className={"w-full"}>
          <hr className={"m-8 border-mtc-black"} />
        </div>

        <h1 className={"mt-8 mb-4 text-3xl font-bold uppercase text-center"}>
          {t("campTitle")}
        </h1>
        <div className={"text-center mb-8"}>
          {t("campIntro")}
        </div>
        <div className={"grid grid-cols-1 md:grid-cols-2 gap-4 mb-24"}>
          <Image src={travel} alt={t("travelAlt")}></Image>
          <div className={"md:mt-4"}>
            <h2 className={"text-xl font-medium mb-4"}>
              {t("tuscanyTitle")}
            </h2>
            <div>
              {t("tuscanyText")}
            </div>
          </div>
        </div>
        <div className={"grid grid-cols-1 md:grid-cols-2 gap-4 mb-8"}>
          <Image src={swim} alt={t("swim")}></Image>
          <div className={"md:mt-4"}>
            <h2 className={"text-xl font-medium mb-4"}>
              {t("swimCampTitle")}
            </h2>
            <div>
              {t("swimCampText")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
