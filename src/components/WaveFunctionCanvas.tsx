"use client";

import { useEffect, useRef, useCallback } from "react";

interface WaveFunctionProps {
  mode: "free" | "harmonic" | "square";
}

export default function WaveFunctionCanvas({ mode }: WaveFunctionProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const timeRef = useRef(0);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const mid = h / 2;

    // Clear with subtle gradient
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "rgba(15, 10, 30, 0.95)");
    bg.addColorStop(1, "rgba(20, 5, 40, 0.95)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = "rgba(139, 92, 246, 0.08)";
    ctx.lineWidth = 1;
    for (let i = 0; i < w; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, h);
      ctx.stroke();
    }
    for (let i = 0; i < h; i += 40) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(w, i);
      ctx.stroke();
    }

    timeRef.current += 0.03;
    const t = timeRef.current;

    // Draw probability density |ψ|²
    const grad1 = ctx.createLinearGradient(0, 0, w, 0);
    grad1.addColorStop(0, "rgba(139, 92, 246, 0.4)");
    grad1.addColorStop(0.5, "rgba(34, 211, 238, 0.4)");
    grad1.addColorStop(1, "rgba(236, 72, 153, 0.4)");

    ctx.beginPath();
    ctx.moveTo(0, mid);
    for (let x = 0; x < w; x++) {
      const nx = (x / w - 0.5) * 10;
      let psi = 0;

      if (mode === "free") {
        psi = Math.exp(-nx * nx / 2) * Math.cos(nx * 3 - t);
      } else if (mode === "harmonic") {
        psi = Math.exp(-nx * nx / 4) * Math.cos(2 * nx - t * 1.5) * (1 + 0.3 * Math.cos(4 * nx - t * 2));
      } else {
        // Square well - superposition of first 3 states
        const L = 5;
        if (Math.abs(nx) < L) {
          psi =
            Math.sin(Math.PI * (nx + L) / (2 * L)) * Math.cos(t) +
            0.5 * Math.sin(2 * Math.PI * (nx + L) / (2 * L)) * Math.cos(1.5 * t) +
            0.25 * Math.sin(3 * Math.PI * (nx + L) / (2 * L)) * Math.cos(2.5 * t);
        }
      }

      const y = mid - psi * (h * 0.35);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineTo(w, mid);
    ctx.strokeStyle = "rgba(34, 211, 238, 0.9)";
    ctx.lineWidth = 2.5;
    ctx.shadowColor = "rgba(34, 211, 238, 0.6)";
    ctx.shadowBlur = 15;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Fill under wave
    ctx.lineTo(w, mid);
    ctx.lineTo(0, mid);
    ctx.closePath();
    ctx.fillStyle = grad1;
    ctx.fill();

    // Draw |ψ|² probability density on top
    ctx.beginPath();
    ctx.moveTo(0, mid);
    for (let x = 0; x < w; x++) {
      const nx = (x / w - 0.5) * 10;
      let psi = 0;

      if (mode === "free") {
        psi = Math.exp(-nx * nx / 2) * Math.cos(nx * 3 - t);
      } else if (mode === "harmonic") {
        psi = Math.exp(-nx * nx / 4) * Math.cos(2 * nx - t * 1.5) * (1 + 0.3 * Math.cos(4 * nx - t * 2));
      } else {
        const L = 5;
        if (Math.abs(nx) < L) {
          psi =
            Math.sin(Math.PI * (nx + L) / (2 * L)) * Math.cos(t) +
            0.5 * Math.sin(2 * Math.PI * (nx + L) / (2 * L)) * Math.cos(1.5 * t) +
            0.25 * Math.sin(3 * Math.PI * (nx + L) / (2 * L)) * Math.cos(2.5 * t);
        }
      }

      const prob = psi * psi;
      const y = mid - prob * (h * 0.3);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineTo(w, mid);
    ctx.closePath();
    const grad2 = ctx.createLinearGradient(0, 0, w, 0);
    grad2.addColorStop(0, "rgba(236, 72, 153, 0.2)");
    grad2.addColorStop(0.5, "rgba(236, 72, 153, 0.35)");
    grad2.addColorStop(1, "rgba(236, 72, 153, 0.2)");
    ctx.fillStyle = grad2;
    ctx.fill();
    ctx.strokeStyle = "rgba(236, 72, 153, 0.6)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Axis
    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, mid);
    ctx.lineTo(w, mid);
    ctx.stroke();

    // Labels
    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.font = "13px Inter, sans-serif";
    ctx.fillText("Re(ψ)", 10, 30);
    ctx.fillStyle = "rgba(236, 72, 153, 0.7)";
    ctx.fillText("|ψ|²", 10, 50);

    animRef.current = requestAnimationFrame(draw);
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = Math.min(400, window.innerHeight * 0.4) * window.devicePixelRatio;
        canvas.style.width = rect.width + "px";
        canvas.style.height = Math.min(400, window.innerHeight * 0.4) + "px";
        const ctx = canvas.getContext("2d");
        if (ctx) ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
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
