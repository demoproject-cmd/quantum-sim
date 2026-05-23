"use client";

import { useEffect, useRef, useCallback } from "react";

interface SchrodingerProps {
  potentialType: "harmonic" | "hydrogen" | "barrier";
}

export default function SchrodingerCanvas({ potentialType }: SchrodingerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const timeRef = useRef(0);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio;
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Background with gradient
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, w * 0.7);
    bg.addColorStop(0, "rgba(25, 15, 45, 1)");
    bg.addColorStop(1, "rgba(10, 5, 20, 1)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    timeRef.current += 0.025;
    const t = timeRef.current;

    const midY = h * 0.5;
    const margin = 50;
    const plotW = w - margin * 2;

    // Draw potential V(x)
    ctx.beginPath();
    for (let px = 0; px < plotW; px++) {
      const nx = (px / plotW - 0.5) * 8;
      let V = 0;

      if (potentialType === "harmonic") {
        V = 0.5 * nx * nx;
      } else if (potentialType === "hydrogen") {
        V = nx < 0.1 ? 10 : -1 / (Math.abs(nx) + 0.3);
      } else {
        V = Math.abs(nx) < 0.8 ? 2 : 0;
      }

      const y = midY - V * 30;
      if (px === 0) ctx.moveTo(margin + px, y);
      else ctx.lineTo(margin + px, y);
    }
    ctx.strokeStyle = "rgba(139, 92, 246, 0.5)";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Energy levels and wavefunctions
    const levels = potentialType === "harmonic" ? [0, 1, 2, 3] :
      potentialType === "hydrogen" ? [0, 1, 2] : [0, 1];

    levels.forEach((n, idx) => {
      const E = potentialType === "harmonic" ? (n + 0.5) * 1.5 :
        potentialType === "hydrogen" ? -1 / ((n + 1) * (n + 1)) * 3 :
        n * 1.5 + 0.5;

      const yLevel = midY - E * 30;

      // Energy level line
      ctx.strokeStyle = `rgba(236, 72, 153, ${0.3 + idx * 0.15})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(margin, yLevel);
      ctx.lineTo(margin + plotW, yLevel);
      ctx.stroke();

      // Label
      ctx.fillStyle = `rgba(236, 72, 153, ${0.5 + idx * 0.15})`;
      ctx.font = "11px Inter, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`n=${n}`, margin - 35, yLevel + 4);

      // Wavefunction (Hermite polynomials approximation)
      const scale = 25 - idx * 3;
      const phase = t * (n + 1) * 0.5;

      // Draw Re(ψ)
      ctx.beginPath();
      for (let px = 0; px < plotW; px++) {
        const nx = (px / plotW - 0.5) * 8;
        let psi = 0;

        if (potentialType === "harmonic") {
          const gauss = Math.exp(-nx * nx / 2.5);
          const hermite = n === 0 ? 1 :
            n === 1 ? 2 * nx :
            n === 2 ? 4 * nx * nx - 2 :
            8 * nx * nx * nx - 12 * nx;
          psi = gauss * hermite * 0.3;
        } else if (potentialType === "hydrogen") {
          if (nx > 0) {
            const r = nx + 0.1;
            const rho = 2 * r / (n + 1);
            psi = Math.pow(rho, n) * Math.exp(-rho / 2) * r * Math.cos(phase);
          }
        } else {
          const gauss = Math.exp(-nx * nx);
          psi = gauss * Math.sin(nx * (n + 1) * 2 - phase);
        }

        const y = yLevel - psi * scale;
        if (px === 0) ctx.moveTo(margin + px, y);
        else ctx.lineTo(margin + px, y);
      }

      const hue = 180 + idx * 60;
      ctx.strokeStyle = `hsla(${hue}, 80%, 65%, 0.9)`;
      ctx.lineWidth = 2;
      ctx.shadowColor = `hsla(${hue}, 80%, 65%, 0.5)`;
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Fill under
      ctx.lineTo(margin + plotW, yLevel);
      ctx.lineTo(margin, yLevel);
      ctx.closePath();
      ctx.fillStyle = `hsla(${hue}, 80%, 65%, 0.1)`;
      ctx.fill();
    });

    // Title and info
    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
    ctx.font = "bold 14px Inter, sans-serif";
    ctx.textAlign = "left";

    const title = potentialType === "harmonic" ? "Quantum Harmonic Oscillator" :
      potentialType === "hydrogen" ? "Hydrogen Atom Radial Wavefunctions" :
      "Particle in a Square Well";

    ctx.fillText(title, margin, 25);

    ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
    ctx.font = "12px Inter, sans-serif";
    ctx.fillText("Schrödinger: Ĥψ = Eψ", w - 150, 25);

    // Axis labels
    ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
    ctx.textAlign = "center";
    ctx.fillText("x", w - 20, midY + 5);
    ctx.fillText("ψ(x)", margin - 10, 45);

    animRef.current = requestAnimationFrame(draw);
  }, [potentialType]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        const dpr = window.devicePixelRatio;
        canvas.width = rect.width * dpr;
        canvas.height = Math.min(400, window.innerHeight * 0.4) * dpr;
        canvas.style.width = rect.width + "px";
        canvas.style.height = Math.min(400, window.innerHeight * 0.4) + "px";
      }
    };
    resize();
    window.addEventListener("resize", resize);

    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [draw]);

  return <canvas ref={canvasRef} className="w-full" />;
}
