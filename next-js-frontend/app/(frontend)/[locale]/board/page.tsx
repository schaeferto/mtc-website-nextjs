import valentin from "@/public/board-members/valentin.jpg";
import max from "@/public/board-members/max.jpg";
import carsten from "@/public/board-members/carsten.jpg";
import eva from "@/public/board-members/eva.jpg";
import marieHarder from "@/public/board-members/marie-harder.jpeg";
import eckart from "@/public/board-members/eckart.jpg";
import Image, { StaticImageData } from "next/image";
import { PiEnvelopeLight } from "react-icons/pi";
import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function Board({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Board");
  const boardMembers: {
    image: StaticImageData;
    surname: string;
    lastname: string;
    position: string;
    imageStyle?: React.CSSProperties;
  }[] = [
    {
      image: valentin,
      surname: "Valentin",
      lastname: "Müller",
      position: t("chair1"),
    },
    {
      image: max,
      surname: "Max",
      lastname: "Meurer",
      position: t("chair2"),
    },
    {
      image: carsten,
      surname: "Carsten",
      lastname: "Friedmann",
      position: t("treasurer"),
    },
    {
      image: eva,
      surname: "Eva",
      lastname: "Dörrbaum",
      position: t("secretary"),
    },
    {
      image: marieHarder,
      surname: "Marie",
      lastname: "Harder",
      position: t("assessorF"),
      imageStyle: {
        transform: "scale(1.4) translateX(-30px) translateY(-20px)",
        transformOrigin: "top left",
      },
    },
    {
      image: eckart,
      surname: "Eckart",
      lastname: "Sußenburger",
      position: t("assessorM"),
    },
  ];

  return (
    <div
      className={"first-content text-mtc-black flex flex-col items-center p-8"}
    >
      <h1 className={"text-center mb-4 text-3xl font-bold uppercase"}>
        {t("title")}
      </h1>
      <div className={"mb-8"}>{t("contacts")}</div>
      <div
        className={
          "grid grid-cols-2 md:grid-cols-3 gap-y-16 gap-x-8 md:gap-x-16 mb-16"
        }
      >
        {boardMembers.map((member, index) => (
          <div key={index}>
            <div className={"overflow-hidden rounded-ee-full mb-4 w-fit"}>
              <Image
                src={member.image}
                alt={member.surname}
                height={200}
                style={member.imageStyle}
              ></Image>
            </div>
            <div className={"text-xl font-bold"}>{member.surname}</div>
            <div className={"text-xl font-bold"}>{member.lastname}</div>
            <div className={"font-medium"}>{member.position}</div>
          </div>
        ))}
      </div>

      <div className={"flex flex-col justify-center"}>
        <div className={"self-start font-bold text-xl mt-8"}>
          {t("questions")}
        </div>
        <div className={"self-start flex gap-2 items-center"}>
          <PiEnvelopeLight size={25}></PiEnvelopeLight>
          <Link href={"mailto:munichtriathlonclub@gmail.com"}>
            <div>munichtriathlonclub@gmail.com</div>
          </Link>
        </div>
      </div>
    </div>
  );
}
