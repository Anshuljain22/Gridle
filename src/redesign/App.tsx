"use client";

import { LiveryProvider } from "./lib/livery";
import { Nav, ScrollRail } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Cockpit } from "./components/Cockpit";
import { Sessions } from "./components/Sessions";
import { Superlicense } from "./components/Superlicense";
import { Footer } from "./components/Footer";

export default function App() {
  return (
    <LiveryProvider>
      <Nav />
      <ScrollRail />
      <main>
        <Hero />
        <Cockpit />
        <Sessions />
        <Superlicense />
      </main>
      <Footer />
    </LiveryProvider>
  );
}
