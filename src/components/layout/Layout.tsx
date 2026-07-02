import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Particles from "../ui/Particles";
import AnimatedBackground from "../ui/AnimatedBackground";

export default function Layout() {
  return (
    <div className="relative min-h-screen flex flex-col selection:bg-cyan-500/30">
      <AnimatedBackground />
      <Particles count={40} />
      <Navbar />
      <main className="flex-1 relative z-10 pt-[64px] md:pt-[80px] flex flex-col">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
