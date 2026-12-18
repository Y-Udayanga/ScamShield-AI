import { useEffect, useState, type ReactNode } from "react";
import { LanguageContext, storedFontSize, storedLang, copy, FONT_SIZES, type FontSize, type Lang } from "../i18n.ts";

export default function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(storedLang);
  const [fontSize, setFontSize] = useState<FontSize>(storedFontSize);
  const large = fontSize > 18;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.style.fontSize = `${fontSize}px`;
    document.documentElement.classList.toggle("large", large);
    try {
      localStorage.setItem("scamshield-lang", lang);
      localStorage.setItem("scamshield-font-size", String(fontSize));
      localStorage.setItem("scamshield-large", large ? "1" : "0");
    } catch {
      /* storage can be blocked */
    }
  }, [lang, fontSize, large]);

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        large,
        setLarge: (next) => setFontSize(next ? 22 : 18),
        fontSize,
        setFontSize: (size) => setFontSize(FONT_SIZES.includes(size) ? size : 18),
        t: copy[lang],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}
