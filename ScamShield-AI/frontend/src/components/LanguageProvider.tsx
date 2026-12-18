import { useEffect, useState, type ReactNode } from "react";
import { LanguageContext, storedLang, storedLarge, copy, type Lang } from "../i18n.ts";

export default function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(storedLang);
  const [large, setLarge] = useState(storedLarge);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.classList.toggle("large", large);
    try {
      localStorage.setItem("scamshield-lang", lang);
      localStorage.setItem("scamshield-large", large ? "1" : "0");
    } catch {
      /* storage can be blocked */
    }
  }, [lang, large]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, large, setLarge, t: copy[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}
