"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function ConfirmationPage({ email }: { email: string }) {
  const t = useTranslations("Apply");
  return (
    <div className="first-content">
      <main
        style={{
          maxWidth: "600px",
          margin: "0 auto",
          padding: "60px 20px",
          textAlign: "center",
        }}
      >
        <div style={{ marginBottom: "30px" }}>
          <div style={{ fontSize: "60px", marginBottom: "20px" }}>✅</div>
          <h1
            style={{ fontSize: "32px", fontWeight: "bold", marginBottom: "15px" }}
          >
            {t("successTitle")}
          </h1>
          <p
            style={{
              color: "#666",
              fontSize: "16px",
              marginBottom: "20px",
              lineHeight: "1.6",
            }}
          >
            {t("successText")}
          </p>
          <div
            style={{
              backgroundColor: "#f5f5f5",
              padding: "15px",
              borderRadius: "8px",
              fontSize: "18px",
              fontWeight: "bold",
              marginBottom: "30px",
              wordBreak: "break-all",
            }}
          >
            {email}
          </div>

          <p style={{ color: "#666", fontSize: "14px", marginBottom: "30px" }}>
            {t("successNote")}
          </p>

          <Link
            href="/"
            style={{
              display: "inline-block",
              backgroundColor: "var(--mtc-yellow)",
              color: "#000",
              padding: "12px 40px",
              fontSize: "16px",
              fontWeight: "bold",
              border: "none",
              borderRadius: "24px",
              textDecoration: "none",
              cursor: "pointer",
              textTransform: "uppercase",
              letterSpacing: "1px",
            }}
          >
            {t("toHome")}
          </Link>
        </div>
      </main>
    </div>
  );
}
