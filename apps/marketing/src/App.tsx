import { Nav } from "./components/Nav";
import { Hero, Marquee } from "./components/Hero";
import { Features } from "./components/Features";
import { Setup } from "./components/Setup";
import { Connect, Channels } from "./components/Connect";
import { UseCases } from "./components/UseCases";
import { Pricing } from "./components/Pricing";
import { Faq } from "./components/Faq";
import { EarlyAccess } from "./components/EarlyAccess";
import { Footer } from "./components/Footer";
import { CookieBanner } from "./components/CookieBanner";

export default function App() {
  return (<><Nav /><main><Hero /><Marquee /><Features /><Setup /><Connect /><Channels /><UseCases /><Pricing /><Faq /><EarlyAccess /></main><Footer /><CookieBanner /></>);
}
