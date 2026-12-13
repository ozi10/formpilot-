import { useLayoutEffect } from "react";
import { initMotion } from "./motion";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Setup } from "./components/Setup";
import { Features } from "./components/Features";
import { InkFilter } from "./components/Sketch";
import { Connect } from "./components/Connect";
import { UseCases } from "./components/UseCases";
import { Pricing } from "./components/Pricing";
import { Faq } from "./components/Faq";
import { EarlyAccess } from "./components/EarlyAccess";
import { Footer } from "./components/Footer";
import { CookieBanner } from "./components/CookieBanner";

export default function App() {
  useLayoutEffect(() => initMotion(), []);
  return (<><InkFilter /><Nav /><main><Hero /><Features /><Setup /><Connect /><UseCases /><Pricing /><Faq /><EarlyAccess /></main><Footer /><CookieBanner /></>);
}
