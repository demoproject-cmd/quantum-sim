"use client";

import { useEffect, useRef, useCallback } from "react";

interface DoubleSlitProps {
  slitSeparation: number;
  slitWidth: number;
  wavelength: number;
}

export default function DoubleSlitCanvas({
  slitSeparation,
  slitWidth,
  wavelength,
}: DoubleSlitProps) {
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

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    bg.addColorStop(0, "rgba(15, 10, 30, 0.95)");
    bg.addColorStop(1, "rgba(20, 5, 40, 0.95)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();

    timeRef.current += 0.05;
    const t = timeRef.current;

    const midX = w * 0.25;
    const midY = h * 0.5;
    const d = slitSeparation * 2;
    const sw = slitWidth * 1.5;
    const lam = wavelength * 0.4;

    // Draw wall
    ctx.fillStyle = "rgba(139, 92, 246, 0.4)";
    ctx.fillRect(midX - 5, 0, 10, midY - d / 2 - sw / 2);
    ctx.fillRect(midX - 5, midY - d / 2 + sw / 2, 10, d - sw);
    ctx.fillRect(midX - 5, midY + d / 2 + sw / 2, 10, h - midY - d / 2 - sw / 2);

    ctx.strokeStyle = "rgba(139, 92, 246, 0.7)";
    ctx.lineWidth = 1;
    ctx.strokeRect(midX - 5, 0, 10, midY - d / 2 - sw / 2);
    ctx.strokeRect(midX - 5, midY - d / 2 + sw / 2, 10, d - sw);
    ctx.strokeRect(midX - 5, midY + d / 2 + sw / 2, 10, h - midY - d / 2 - sw / 2);

    // Draw incoming wave (plane wave from left)
    for (let y = 0; y < h; y += 3) {
      const x = midX - 20 + Math.sin(y / lam * 0.5 - t * 3) * 10;
      const alpha = 0.3 + 0.2 * Math.sin(y / lam * 0.5 - t * 3);
      ctx.fillStyle = `rgba(34, 211, 238, ${alpha})`;
      ctx.fillRect(x, y, 15, 2);
    }

    // Draw interference pattern on screen
    const screenX = w * 0.75;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(screenX, 0);
    ctx.lineTo(screenX, h);
    ctx.stroke();
    ctx.setLineDash([]);

    // Calculate and draw intensity pattern on screen
    ctx.beginPath();
    ctx.moveTo(screenX, 0);
    for (let y = 0; y < h; y++) {
      const dy = y - midY;
      const theta1 = Math.atan2(dy - d / 2, w * 0.5);
      const theta2 = Math.atan2(dy + d / 2, w * 0.5);
      const k = (2 * Math.PI) / lam;
      const delta = k * (d / 2) * Math.sin(theta1) * Math.cos(theta1 - theta2);
      const single = Math.sin(k * sw * 0.5 * Math.sin(theta1)) / (k * sw * 0.5 * Math.sin(theta1) || 1);
      const intensity = Math.pow(single, 2) * Math.pow(Math.cos(delta), 2);
      const xi = screenX + intensity * (w * 0.15);
      ctx.lineTo(xi, y);
    }
    const intGrad = ctx.createLinearGradient(screenX, 0, screenX + w * 0.15, 0);
    intGrad.addColorStop(0, "rgba(236, 72, 153, 0.1)");
    intGrad.addColorStop(1, "rgba(236, 72, 153, 0.3)");
    ctx.lineTo(screenX, h);
    ctx.closePath();
    ctx.fillStyle = intGrad;
    ctx.fill();
    ctx.strokeStyle = "rgba(236, 72, 153, 0.8)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw circular waves from each slit
    const slit1Y = midY - d / 2;
    const slit2Y = midY + d / 2;
    const waveRadius = (w * 0.6);

    for (let ring = 0; ring < waveRadius; ring += lam * 1.2) {
      const alpha = Math.max(0, 0.15 - (ring / waveRadius) * 0.15);

      // From slit 1
      ctx.beginPath();
      ctx.arc(midX, slit1Y, ring + (t * 10) % (lam * 1.2), -0.5, 0.5);
      ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // From slit 2
      ctx.beginPath();
      ctx.arc(midX, slit2Y, ring + (t * 10) % (lam * 1.2), -0.5, 0.5);
      ctx.strokeStyle = `rgba(139, 92, 246, ${alpha})`;
      ctx.stroke();
    }

    // Labels
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.font = "13px Inter, sans-serif";
    ctx.fillText("Source", 10, 25);
    ctx.fillText("Slits", midX - 20, h - 15);
    ctx.textAlign = "right";
    ctx.fillText("Detection Screen", screenX - 10, h - 15);

    animRef.current = requestAnimationFrame(draw);
  }, [slitSeparation, slitWidth, wavelength]);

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
