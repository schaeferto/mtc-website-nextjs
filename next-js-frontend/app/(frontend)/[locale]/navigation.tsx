"use client";

import Image from "next/image";
import {
  PiFacebookLogoLight,
  PiInstagramLogoLight,
  PiEnvelopeLight,
  PiListLight,
  PiXLight,
  PiCaretDown,
  PiCaretLeft,
  PiCaretRight,
} from "react-icons/pi";
import "./globals.css";
import { IconContext } from "react-icons";
import { useMediaQuery } from "react-responsive";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import NextLink from "next/link";

const LanguageToggle = () => {
  const locale = useLocale();
  const t = useTranslations("Language");
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div
      role="group"
      aria-label={t("label")}
      className={
        "flex items-center rounded-full border border-mtc-yellow overflow-hidden text-[11px] font-bold leading-none shrink-0"
      }
    >
      {routing.locales.map((code) => {
        const active = code === locale;
        return (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={active}
            onClick={() => {
              if (!active) router.replace(pathname, { locale: code });
            }}
            className={`px-2 py-1 transition-colors ${
              active
                ? "bg-mtc-yellow text-mtc-black"
                : "text-mtc-yellow hover:bg-mtc-yellow/20"
            }`}
          >
            {t(code)}
          </button>
        );
      })}
    </div>
  );
};

const DesktopMenu = () => {
  const t = useTranslations("Nav");
  const [display, setDisplay] = useState("hidden");
  return (
    <nav className={"flex items-center"}>
      <div className={"flex mr-24 gap-8 text-xl"}>
        <Link href={"/"} className={""}>
          {t("home")}
        </Link>
        <Link href={"/news"}>{t("news")}</Link>
        <div
          className={"relative cursor-pointer"}
          onMouseOver={() => setDisplay("block")}
          onMouseOut={() => setDisplay("hidden")}
        >
          <div className={"cursor-pointer flex gap-2 items-start"}>
            <span>{t("club")}</span>
            <PiCaretDown size={22} className={"self-center"}></PiCaretDown>
          </div>
          <div
            className={`${display} absolute z-10 bg-mtc-black px-6 py-3 whitespace-nowrap cursor-default flex flex-col gap-2`}
            onMouseOut={() => setDisplay("hidden")}
            onClick={() => setDisplay("hidden")}
          >
            <Link href={"/league"} className={"block"}>
              {t("league")}
            </Link>
            <Link href={"/board"} className={"block"}>
              {t("board")}
            </Link>
            <Link href={"/join"} className={"block"}>
              {t("join")}
            </Link>
          </div>
        </div>
      </div>
      <NavIconList />
    </nav>
  );
};

const MobileMenu = ({ onMenuClick }: { onMenuClick: () => void }) => {
  const t = useTranslations("Nav");
  return (
    <div className={"flex items-center mr-4"}>
      <NavIconList />
      <PiListLight
        size={40}
        onClick={onMenuClick}
        aria-label={t("openMenu")}
        className={"cursor-pointer"}
      />
    </div>
  );
};

const NavIconList = () => {
  return (
    <IconContext.Provider value={{ color: "#FDE480", size: "36" }}>
      <div className={"flex items-center gap-2 lg:mr-12 mr-4"}>
        <LanguageToggle />
        <NextLink href={"https://www.instagram.com/mtc_munich/"} target={"_blank"}>
          <PiInstagramLogoLight />
        </NextLink>
        <NextLink href={"https://www.facebook.com/mtcmunich/"} target={"_blank"}>
          <PiFacebookLogoLight />
        </NextLink>
        <NextLink href={"mailto:munichtriathlonclub@gmail.com"}>
          <PiEnvelopeLight />
        </NextLink>
      </div>
    </IconContext.Provider>
  );
};

const SideMenu = ({ onClose }: { onClose: () => void }) => {
  const t = useTranslations("Nav");
  const [showClubSubNav, setShowClubSubNav] = useState(false);
  const rootNav = (
    <nav className={"grid grid-cols-1 gap-6 text-2xl mt-4"}>
      <div className={"col-start-1"}>&nbsp;</div>
      <Link href="/" onClick={onClose} className={"ml-10"}>
        {t("home")}
      </Link>
      <Link href="/news" onClick={onClose} className={"ml-10"}>
        {t("news")}
      </Link>
      <div
        onClick={() => setShowClubSubNav(true)}
        className={"flex items-center justify-between ml-10"}
      >
        <span>{t("club")}</span>
        <PiCaretRight size={26} className={"mr-8"}></PiCaretRight>
      </div>
    </nav>
  );

  const clubSubNav = (
    <nav className={"grid grid-cols-1 gap-6 text-2xl mt-4"}>
      <div
        className={"flex content-center items-center h-8"}
        onClick={() => setShowClubSubNav(false)}
      >
        <PiCaretLeft size={26} className={"text-gray-400"}></PiCaretLeft>
        <span className={"text-sm text-gray-400 ml-4"}>{t("back")}</span>
      </div>
      <Link href={"/league"} className={"block ml-10"} onClick={onClose}>
        {t("league")}
      </Link>
      <Link href={"/board"} className={"block ml-10"} onClick={onClose}>
        {t("board")}
      </Link>
      <Link href={"/join"} className={"block ml-10"} onClick={onClose}>
        {t("join")}
      </Link>
    </nav>
  );

  return (
    <div className="fixed top-0 right-0 bg-transparent z-10 w-full h-full flex overflow-auto">
      <div onClick={onClose} className={"grow backdrop-blur-sm"}></div>
      <div
        className={
          "flex flex-col w-9/12 h-full bg-mtc-black overflow-auto pl-4"
        }
      >
        <PiXLight
          size={40}
          onClick={onClose}
          className={"shrink-0 self-end m-6 cursor-pointer"}
          aria-label={t("close")}
        />
        {showClubSubNav ? clubSubNav : rootNav}
      </div>
    </div>
  );
};

export default function Navigation() {
  const [isClient, setIsClient] = useState(false);
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false);
  const isSmartphone = useMediaQuery({ query: "(min-width: 768px)" });

  useEffect(() => {
    if (isSideMenuOpen) {
      document.body.classList.add("no-scroll");
    } else {
      document.body.classList.remove("no-scroll");
    }
  }, [isSideMenuOpen]);

  // Set isClient to true, when this component is in client
  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null; // or a loading spinner
  }

  const handleMenuClick = () => {
    setIsSideMenuOpen(true);
  };

  const handleCloseMenu = () => {
    setIsSideMenuOpen(false);
  };

  let prevScrollpos = window.scrollY;
  window.onscroll = function () {
    const currentScrollPos = window.scrollY;
    const elementById = document.getElementById("navigation");
    if (!elementById) {
      throw new Error("navigation not found");
    }

    if (prevScrollpos > currentScrollPos || currentScrollPos <= 96) {
      elementById.style.top = "0px";
    } else {
      elementById.style.top = "-96px";
    }
    prevScrollpos = currentScrollPos;
  };

  return (
    <nav
      className="bg-mtc-black text-white h-24 flex items-center w-full justify-between fixed top-0 z-50"
      id={"navigation"}
    >
      <div>
        <Link href={"/"}>
          <Image
            src="/logo-transparent.png"
            alt="Logo"
            width={84}
            height={84}
            className={`ml-3`}
            priority
          />
        </Link>
      </div>
      {isSmartphone ? (
        <DesktopMenu />
      ) : (
        <MobileMenu onMenuClick={handleMenuClick} />
      )}
      {isSideMenuOpen && <SideMenu onClose={handleCloseMenu} />}
    </nav>
  );
}
