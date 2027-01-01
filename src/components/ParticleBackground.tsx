import { Particles, ParticlesProvider } from "@tsparticles/react";
import { loadFull } from "tsparticles";

export default function ParticleBackground() {
  return (
    <ParticlesProvider init={loadFull}>
      <Particles
        id="bg-particles"
        className="particles-layer"
        options={{
          fullscreen: false,
          background: { color: "transparent" },
          particles: {
            number: { value: 50 },
            color: { value: ["#ffffff", "#e6c583", "#5aa9f0"] },
            shape: { type: "circle" },
            opacity: { value: 0.35, random: true },
            size: { value: 2.2, random: { enable: true, minimumValue: 0.8 } },
            move: {
              enable: true,
              speed: 0.6,
              direction: "top",
              outModes: { default: "out" },
            },
          },
          interactivity: {
            events: { onHover: { enable: true, mode: "repulse" } },
            modes: { repulse: { distance: 70, duration: 0.4 } },
          },
        }}
      />
    </ParticlesProvider>
  );
}