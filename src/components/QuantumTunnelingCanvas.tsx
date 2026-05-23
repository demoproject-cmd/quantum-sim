"use client";

import { useEffect, useRef, useCallback } from "react";

interface QuantumTunnelingProps {
  barrierHeight: number;
  barrierWidth: number;
  energy: number;
}

export default function QuantumTunnelingCanvas({
  barrierHeight,
  barrierWidth,
  energy,
}: QuantumTunnelingProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const timeRef = useRef(0);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width / window.devicePixelRatio;
    const h = canvas.height / window.devicePixelRatio;
    const mid = h * 0.5;

    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "rgba(15, 10, 30, 0.95)");
    bg.addColorStop(1, "rgba(20, 5, 40, 0.95)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    timeRef.current += 0.04;
    const t = timeRef.current;

    const barrierLeft = w * 0.45;
    const barrierRight = barrierLeft + (barrierWidth / 10) * 60;
    const barrierTop = h * (0.5 - (barrierHeight / 10) * 0.35);
    const barrierBottom = h * (0.5 + (barrierHeight / 10) * 0.35);

    // Draw barrier
    const barrierGrad = ctx.createLinearGradient(barrierLeft, 0, barrierRight, 0);
    barrierGrad.addColorStop(0, "rgba(139, 92, 246, 0.3)");
    barrierGrad.addColorStop(0.5, "rgba(139, 92, 246, 0.5)");
    barrierGrad.addColorStop(1, "rgba(139, 92, 246, 0.3)");
    ctx.fillStyle = barrierGrad;
    ctx.fillRect(barrierLeft, barrierTop, barrierRight - barrierLeft, barrierBottom - barrierTop);

    ctx.strokeStyle = "rgba(139, 92, 246, 0.8)";
    ctx.lineWidth = 2;
    ctx.strokeRect(barrierLeft, barrierTop, barrierRight - barrierLeft, barrierBottom - barrierTop);

    // Barrier label
    ctx.fillStyle = "rgba(139, 92, 246, 0.8)";
    ctx.font = "bold 12px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("V₀", (barrierLeft + barrierRight) / 2, barrierTop - 8);

    // Calculate tunneling coefficient
    const T = energy < barrierHeight
      ? Math.exp(-2 * Math.sqrt(2 * (barrierHeight - energy)) * (barrierWidth / 10) * 0.5)
      : 1;
    const R = 1 - T;

    // Incident wave (left of barrier)
    const k1 = 1 + energy * 0.5;
    const k2 = 0.5 + energy * 0.3;

    // Incoming wave
    ctx.beginPath();
    for (let x = 0; x < barrierLeft; x++) {
      const nx = x / w;
      const incident = Math.cos(k1 * nx * 30 - t * 3) * Math.exp(-((nx - 0.25) * (nx - 0.25)) / 0.02);
      const reflected = Math.cos(k1 * nx * 30 + t * 3) * Math.sqrt(R) * Math.exp(-((nx - 0.25) * (nx - 0.25)) / 0.02);
      const y = mid - (incident + reflected) * mid * 0.6;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "rgba(34, 211, 238, 0.9)";
    ctx.lineWidth = 2.5;
    ctx.shadowColor = "rgba(34, 211, 238, 0.5)";
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Fill incoming
    ctx.lineTo(barrierLeft, mid);
    ctx.lineTo(0, mid);
    ctx.closePath();
    const gradInc = ctx.createLinearGradient(0, 0, barrierLeft, 0);
    gradInc.addColorStop(0, "rgba(34, 211, 238, 0.15)");
    gradInc.addColorStop(1, "rgba(34, 211, 238, 0.05)");
    ctx.fillStyle = gradInc;
    ctx.fill();

    // Transmitted wave (right of barrier)
    ctx.beginPath();
    for (let x = Math.floor(barrierRight); x < w; x++) {
      const nx = x / w;
      const transmitted = Math.sqrt(T) * Math.cos(k2 * nx * 30 - t * 3) * Math.exp(-((nx - 0.75) * (nx - 0.75)) / 0.03);
      const y = mid - transmitted * mid * 0.6;
      if (x === Math.floor(barrierRight)) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "rgba(236, 72, 153, 0.9)";
    ctx.lineWidth = 2.5;
    ctx.shadowColor = "rgba(236, 72, 153, 0.5)";
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Fill transmitted
    ctx.lineTo(w, mid);
    ctx.lineTo(barrierRight, mid);
    ctx.closePath();
    const gradTrans = ctx.createLinearGradient(barrierRight, 0, w, 0);
    gradTrans.addColorStop(0, "rgba(236, 72, 153, 0.05)");
    gradTrans.addColorStop(1, "rgba(236, 72, 153, 0.15)");
    ctx.fillStyle = gradTrans;
    ctx.fill();

    // Tunneling probability display
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
    ctx.font = "13px Inter, sans-serif";
    ctx.fillText(`Tunneling Probability: ${(T * 100).toFixed(1)}%`, 10, 30);
    ctx.fillText(`Transmission: ${(T * 100).toFixed(1)}%  |  Reflection: ${(R * 100).toFixed(1)}%`, 10, 50);

    // Energy labels
    ctx.fillStyle = "rgba(34, 211, 238, 0.6)";
    ctx.font = "12px Inter, sans-serif";
    ctx.fillText("Incident + Reflected", 10, h - 20);
    ctx.fillStyle = "rgba(236, 72, 153, 0.6)";
    ctx.textAlign = "right";
    ctx.fillText("Transmitted", w - 10, h - 20);

    animRef.current = requestAnimationFrame(draw);
  }, [barrierHeight, barrierWidth, energy]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        const dpr = window.devicePixelRatio;
        canvas.width = rect.width * dpr;
        canvas.height = Math.min(350, window.innerHeight * 0.35) * dpr;
        canvas.style.width = rect.width + "px";
        canvas.style.height = Math.min(350, window.innerHeight * 0.35) + "px";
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
