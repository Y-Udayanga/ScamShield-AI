import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import LanguageProvider from "./components/LanguageProvider.tsx";
import Layout from "./components/Layout.tsx";
import About from "./pages/About.tsx";
import Check from "./pages/Check.tsx";
import Help from "./pages/Help.tsx";
import Home from "./pages/Home.tsx";
import Learn from "./pages/Learn.tsx";
import Recover from "./pages/Recover.tsx";
import Result from "./pages/Result.tsx";

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/check" element={<Check />} />
            <Route path="/result" element={<Result />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/help" element={<Help />} />
            <Route path="/recover" element={<Recover />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}
