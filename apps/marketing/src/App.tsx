import { useLayoutEffect } from "react";
import { initMotion } from "./motion";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Setup } from "./components/Setup";
import { Pricing } from "./components/Pricing";
import { Faq } from "./components/Faq";
import { EarlyAccess } from "./components/EarlyAccess";
import { Footer } from "./components/Footer";

export default function App() {
  useLayoutEffect(() => initMotion(), []);
  return (<><Nav /><main><Hero /><Setup /><Pricing /><Faq /><EarlyAccess /></main><Footer /></>);
}
