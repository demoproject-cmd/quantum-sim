"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";

const WaveFunctionCanvas = dynamic(() => import("@/components/WaveFunctionCanvas"), { ssr: false });
const QuantumTunnelingCanvas = dynamic(() => import("@/components/QuantumTunnelingCanvas"), { ssr: false });
const DoubleSlitCanvas = dynamic(() => import("@/components/DoubleSlitCanvas"), { ssr: false });
const SchrodingerCanvas = dynamic(() => import("@/components/SchrodingerCanvas"), { ssr: false });

type Tab = "wave" | "tunneling" | "doubleslit" | "schrodinger";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("wave");
  const [mounted, setMounted] = useState(false);

  // Wave function state
  const [waveMode, setWaveMode] = useState<"free" | "harmonic" | "square">("free");

  // Tunneling state
  const [barrierHeight, setBarrierHeight] = useState(5);
  const [barrierWidth, setBarrierWidth] = useState(2);
  const [energy, setEnergy] = useState(2);

  // Double slit state
  const [slitSeparation, setSlitSeparation] = useState(5);
  const [slitWidth, setSlitWidth] = useState(1.5);
  const [wavelength, setWavelength] = useState(3);

  // Schrödinger state
  const [potentialType, setPotentialType] = useState<"harmonic" | "hydrogen" | "barrier">("harmonic");

  useEffect(() => {
    setMounted(true);
  }, []);

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: "wave", label: "Wave Functions", icon: "〰️" },
    { id: "tunneling", label: "Quantum Tunneling", icon: "🔬" },
    { id: "doubleslit", label: "Double Slit", icon: "💨" },
    { id: "schrodinger", label: "Schrödinger EQ", icon: "⚛️" },
  ];

  if (!mounted) return null;

  return (
    <div className="min-h-screen p-4 md:p-6 lg:p-8">
      {/* Animated background orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: "-3s" }} />
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-pink-500/8 rounded-full blur-3xl animate-float" style={{ animationDelay: "-1.5s" }} />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gradient mb-3">
            Quantum Physics Simulator
          </h1>
          <p className="text-white/50 text-lg md:text-xl">
            Interactive quantum mechanics visualization
          </p>
        </header>

        {/* Navigation Tabs */}
        <nav className="flex flex-wrap justify-center gap-2 mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 rounded-xl font-medium transition-all duration-300 text-sm md:text-base ${
                activeTab === tab.id
                  ? "glass glow-purple text-white border-purple-400/50"
                  : "glass glass-hover text-white/60"
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* Main Content */}
        <main className="space-y-6">
          {/* Canvas Area */}
          <div className="glass rounded-2xl p-4 md:p-6">
            {activeTab === "wave" && <WaveFunctionCanvas mode={waveMode} />}
            {activeTab === "tunneling" && (
              <QuantumTunnelingCanvas
                barrierHeight={barrierHeight}
                barrierWidth={barrierWidth}
                energy={energy}
              />
            )}
            {activeTab === "doubleslit" && (
              <DoubleSlitCanvas
                slitSeparation={slitSeparation}
                slitWidth={slitWidth}
                wavelength={wavelength}
              />
            )}
            {activeTab === "schrodinger" && <SchrodingerCanvas potentialType={potentialType} />}
          </div>

          {/* Controls */}
          <div className="glass rounded-2xl p-5 md:p-6">
            {activeTab === "wave" && (
              <div className="space-y-4">
                <h3 className="text-white/70 font-semibold text-sm uppercase tracking-wider">Wave Function Mode</h3>
                <div className="flex flex-wrap gap-3">
                  {(["free", "harmonic", "square"] as const).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setWaveMode(mode)}
                      className={`px-4 py-2 rounded-lg transition-all duration-200 text-sm capitalize ${
                        waveMode === mode
                          ? "bg-gradient-to-r from-purple-500 to-cyan-500 text-white shadow-lg"
                          : "bg-white/5 text-white/50 hover:bg-white/10"
                      }`}
                    >
                      {mode === "free" ? "Free Particle" : mode === "harmonic" ? "Harmonic Oscillator" : "Infinite Well"}
                    </button>
                  ))}
                </div>
                <p className="text-white/40 text-sm mt-4">
                  {waveMode === "free" && "A Gaussian wave packet propagating freely. Watch the real part (cyan) oscillate and see the probability density (pink) diffuse over time."}
                  {waveMode === "harmonic" && "Wavefunction in a quadratic potential. Energy eigenstates of the quantum harmonic oscillator with Eₙ = (n + ½)ℏω."}
                  {waveMode === "square" && "Superposition of the first three energy eigenstates in an infinite square well. Observe the time-dependent evolution."}
                </p>
              </div>
            )}

            {activeTab === "tunneling" && (
              <div className="space-y-5">
                <h3 className="text-white/70 font-semibold text-sm uppercase tracking-wider">Barrier Parameters</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-white/50 text-sm flex justify-between">
                      <span>Barrier Height (V₀)</span>
                      <span className="text-cyan-400">{barrierHeight.toFixed(1)}</span>
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="0.1"
                      value={barrierHeight}
                      onChange={(e) => setBarrierHeight(parseFloat(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-white/50 text-sm flex justify-between">
                      <span>Barrier Width (a)</span>
                      <span className="text-cyan-400">{barrierWidth.toFixed(1)}</span>
                    </label>
                    <input
                      type="range"
                      min="0.5"
                      max="5"
                      step="0.1"
                      value={barrierWidth}
                      onChange={(e) => setBarrierWidth(parseFloat(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-white/50 text-sm flex justify-between">
                      <span>Particle Energy (E)</span>
                      <span className="text-cyan-400">{energy.toFixed(1)}</span>
                    </label>
                    <input
                      type="range"
                      min="0.1"
                      max="10"
                      step="0.1"
                      value={energy}
                      onChange={(e) => setEnergy(parseFloat(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>
                <p className="text-white/40 text-sm">
                  When E &lt; V₀, the particle has a non-zero probability of tunneling through the barrier. Adjust the parameters to see how tunneling probability changes.
                </p>
              </div>
            )}

            {activeTab === "doubleslit" && (
              <div className="space-y-5">
                <h3 className="text-white/70 font-semibold text-sm uppercase tracking-wider">Slit Configuration</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-white/50 text-sm flex justify-between">
                      <span>Slit Separation (d)</span>
                      <span className="text-cyan-400">{slitSeparation.toFixed(1)}</span>
                    </label>
                    <input
                      type="range"
                      min="2"
                      max="10"
                      step="0.5"
                      value={slitSeparation}
                      onChange={(e) => setSlitSeparation(parseFloat(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-white/50 text-sm flex justify-between">
                      <span>Slit Width (a)</span>
                      <span className="text-cyan-400">{slitWidth.toFixed(1)}</span>
                    </label>
                    <input
                      type="range"
                      min="0.5"
                      max="3"
                      step="0.1"
                      value={slitWidth}
                      onChange={(e) => setSlitWidth(parseFloat(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-white/50 text-sm flex justify-between">
                      <span>Wavelength (λ)</span>
                      <span className="text-cyan-400">{wavelength.toFixed(1)}</span>
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="6"
                      step="0.5"
                      value={wavelength}
                      onChange={(e) => setWavelength(parseFloat(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>
                <p className="text-white/40 text-sm">
                  The interference pattern emerges from the superposition of waves passing through both slits. Fringe spacing depends on the wavelength and slit separation: Δy = λL/d.
                </p>
              </div>
            )}

            {activeTab === "schrodinger" && (
              <div className="space-y-5">
                <h3 className="text-white/70 font-semibold text-sm uppercase tracking-wider">Potential Type</h3>
                <div className="flex flex-wrap gap-3">
                  {(["harmonic", "hydrogen", "barrier"] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => setPotentialType(type)}
                      className={`px-4 py-2 rounded-lg transition-all duration-200 text-sm ${
                        potentialType === type
                          ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                          : "bg-white/5 text-white/50 hover:bg-white/10"
                      }`}
                    >
                      {type === "harmonic" ? "Harmonic Oscillator" : type === "hydrogen" ? "Hydrogen Atom" : "Square Well"}
                    </button>
                  ))}
                </div>
                <p className="text-white/40 text-sm">
                  {potentialType === "harmonic" && "V(x) = ½mω²x². The QHO has equally spaced energy levels Eₙ = ℏω(n + ½) and Hermite polynomial wavefunctions."}
                  {potentialType === "hydrogen" && "V(r) = -e²/(4πε₀r). Radial wavefunctions Rₙₗ(r) with quantum numbers n and l."}
                  {potentialType === "barrier" && "V(x) = ∞ for x < 0 and x > L, V(x) = V₀ for 0 < x < a. Bound states with tunneling into the barrier region."}
                </p>
              </div>
            )}
          </div>

          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass rounded-xl p-4 glass-hover transition-all duration-300">
              <div className="text-2xl mb-2">⚛️</div>
              <h3 className="text-white/80 font-semibold mb-1">Wave-Particle Duality</h3>
              <p className="text-white/40 text-sm">Particles exhibit both wave and particle behavior, described by the wavefunction ψ.</p>
            </div>
            <div className="glass rounded-xl p-4 glass-hover transition-all duration-300">
              <div className="text-2xl mb-2">🎲</div>
              <h3 className="text-white/80 font-semibold mb-1">Probabilistic Nature</h3>
              <p className="text-white/40 text-sm">|ψ|² gives the probability density of finding a particle at a given position.</p>
            </div>
            <div className="glass rounded-xl p-4 glass-hover transition-all duration-300">
              <div className="text-2xl mb-2">🔮</div>
              <h3 className="text-white/80 font-semibold mb-1">Quantum Tunneling</h3>
              <p className="text-white/40 text-sm">Particles can pass through potential barriers classically forbidden by energy conservation.</p>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="text-center mt-12 mb-6">
          <p className="text-white/30 text-sm">
            Quantum Physics Simulator · Built with Next.js & HTML5 Canvas
          </p>
        </footer>
      </div>
    </div>
  );
}
