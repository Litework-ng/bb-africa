'use client';

/**
 * LivingMotif — geographic Africa (Natural Earth projection)
 * Uses AFRICA_PATH / AFRICA_HUBS from africa-map.generated.
 * Focal hub (highest strength) gets a clearer bloom; secondary hubs recede.
 */

import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  AFRICA_HUBS,
  AFRICA_PATH,
  AFRICA_VIEWBOX,
} from './africa-map.generated';

type Props = {
  density?: number;
  className?: string;
};

type Hub = (typeof AFRICA_HUBS)[number];
type Route = { a: number; b: number; bend: number };
type Particle = {
  route: number;
  t: number;
  speed: number;
  size: number;
  alpha: number;
};
type Point = { x: number; y: number };

// Connections use projected hub coordinates from the same Natural Earth projection.
const ROUTES: Route[] = [
  { a: 1, b: 2, bend: -24 },
  { a: 0, b: 6, bend: 42 },
  { a: 6, b: 7, bend: 32 },
  { a: 0, b: 3, bend: 26 },
  { a: 3, b: 7, bend: -34 },
  { a: 6, b: 5, bend: -24 },
  { a: 5, b: 4, bend: 22 },
  { a: 2, b: 0, bend: -32 },
  { a: 6, b: 8, bend: 30 },
];

function mapPoint(
  point: { x: number; y: number },
  scale: number,
  offsetX: number,
  offsetY: number,
): Point {
  return {
    x: offsetX + point.x * scale,
    y: offsetY + point.y * scale,
  };
}

function routeControls(a: Point, b: Point, bend: number) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / length;
  const ny = dx / length;

  return {
    c1: {
      x: a.x + dx * 0.34 + nx * bend,
      y: a.y + dy * 0.34 + ny * bend,
    },
    c2: {
      x: a.x + dx * 0.68 + nx * bend,
      y: a.y + dy * 0.68 + ny * bend,
    },
  };
}

function pointOnRoute(a: Point, b: Point, bend: number, t: number): Point {
  const { c1, c2 } = routeControls(a, b, bend);
  const u = 1 - t;
  return {
    x: u ** 3 * a.x + 3 * u ** 2 * t * c1.x + 3 * u * t ** 2 * c2.x + t ** 3 * b.x,
    y: u ** 3 * a.y + 3 * u ** 2 * t * c1.y + 3 * u * t ** 2 * c2.y + t ** 3 * b.y,
  };
}

export default function LivingMotif({ density = 0.7, className = '' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let scale = 1;
    let offsetX = 0;
    let offsetY = 0;
    let frame = 0;
    let lastTime = 0;
    let elapsed = 0;
    let africa = new Path2D();
    let hubs: Point[] = [];
    let particles: Particle[] = [];
    let networkNodes: { x: number; y: number; alpha: number }[] = [];

    const reduced = Boolean(reduceMotion);

    // Single primary hub — highest strength in the generated set
    const focalIndex = AFRICA_HUBS.reduce(
      (best, hub, i, arr) => (hub.strength > arr[best].strength ? i : best),
      0,
    );

    const seedNetwork = () => {
      networkNodes = [];
      // Slightly lower density so the map stays crisp, not noisy
      const count = Math.floor(140 * density);
      let attempts = 0;

      while (networkNodes.length < count && attempts < count * 24) {
        attempts++;
        const x = offsetX + Math.random() * AFRICA_VIEWBOX.width * scale;
        const y = offsetY + Math.random() * AFRICA_VIEWBOX.height * scale;
        if (!ctx.isPointInPath(africa, x, y)) continue;
        networkNodes.push({ x, y, alpha: 0.08 + Math.random() * 0.18 });
      }

      particles = ROUTES.flatMap((_, route) => {
        const amount = Math.max(2, Math.floor(3 * density));
        return Array.from({ length: amount }, () => ({
          route,
          t: Math.random(),
          speed: 0.04 + Math.random() * 0.025,
          size: 1 + Math.random() * 0.55,
          alpha: 0.32 + Math.random() * 0.32,
        }));
      });
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Preserve geographic proportions — never stretch the continent
      scale = Math.min(width / AFRICA_VIEWBOX.width, height / AFRICA_VIEWBOX.height);
      scale *= 1.09;
      offsetX = (width - AFRICA_VIEWBOX.width * scale) / 2;
      offsetY = (height - AFRICA_VIEWBOX.height * scale) / 2;

      const matrix = new DOMMatrix().translate(offsetX, offsetY).scale(scale);
      africa = new Path2D();
      africa.addPath(new Path2D(AFRICA_PATH), matrix);
      hubs = AFRICA_HUBS.map((hub) => mapPoint(hub, scale, offsetX, offsetY));
      seedNetwork();
    };

    const draw = (timestamp: number) => {
      const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.05) : 0;
      lastTime = timestamp;
      elapsed += dt;
      ctx.clearRect(0, 0, width, height);

      // Soft land fill — restrained
      ctx.fillStyle = 'rgba(14,186,88,0.07)';
      ctx.fill(africa);

      // Crisp coastline
      ctx.save();
      ctx.shadowColor = 'rgba(54, 220, 130, 0.16)';
      ctx.shadowBlur = 16;
      ctx.strokeStyle = 'rgba(180, 230, 200, 0.48)';
      ctx.lineWidth = 1.25;
      ctx.stroke(africa);
      ctx.restore();

      ctx.save();
      ctx.clip(africa);

      // Local network — quieter so routes and hubs lead
      ctx.lineWidth = 0.7;
      const linkDist = 42 * Math.max(0.65, scale);
      for (let i = 0; i < networkNodes.length; i++) {
        const node = networkNodes[i];
        let nearest = -1;
        let nearestDistance = linkDist;

        for (let j = 0; j < networkNodes.length; j++) {
          if (i === j) continue;
          const candidate = networkNodes[j];
          const distance = Math.hypot(node.x - candidate.x, node.y - candidate.y);
          if (distance < nearestDistance) {
            nearestDistance = distance;
            nearest = j;
          }
        }

        if (nearest >= 0) {
          const neighbour = networkNodes[nearest];
          ctx.beginPath();
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(neighbour.x, neighbour.y);
          ctx.strokeStyle = `rgba(145,220,175,${0.07 + node.alpha * 0.16})`;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(node.x, node.y, 0.95, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,245,220,${Math.min(node.alpha + 0.08, 0.42)})`;
        ctx.fill();
      }

      // Ecosystem routes
      ROUTES.forEach((route, index) => {
        const a = hubs[route.a];
        const b = hubs[route.b];
        if (!a || !b) return;
        const { c1, c2 } = routeControls(a, b, route.bend * scale);
        const primary = index < 5;

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, b.x, b.y);
        ctx.strokeStyle = primary
          ? `rgba(14,210,100,${0.28 + (reduced ? 0 : Math.sin(elapsed * 1.1 + index) * 0.05)})`
          : 'rgba(160,210,180,0.14)';
        ctx.lineWidth = primary ? 1.2 : 0.75;
        ctx.stroke();

        if (!reduced && primary) {
          ctx.setLineDash([6, 18]);
          ctx.lineDashOffset = -elapsed * 12;
          ctx.strokeStyle = 'rgba(120,245,170,0.14)';
          ctx.lineWidth = 1.45;
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.lineDashOffset = 0;
        }
      });

      // Packets on routes
      particles.forEach((particle) => {
        if (!reduced) particle.t = (particle.t + particle.speed * dt) % 1;
        const route = ROUTES[particle.route];
        const ha = hubs[route.a];
        const hb = hubs[route.b];
        if (!ha || !hb) return;
        const point = pointOnRoute(ha, hb, route.bend * scale, particle.t);
        const pulse = reduced ? 1 : 0.75 + Math.sin(elapsed * 1.5 + particle.route) * 0.25;
        ctx.beginPath();
        ctx.arc(point.x, point.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(75,225,145,${particle.alpha * pulse})`;
        ctx.fill();
      });

      // Hubs — one clear focal, others quieter
      AFRICA_HUBS.forEach((hub: Hub, index: number) => {
        const pt = hubs[index];
        if (!pt) return;
        const { x, y } = pt;
        const isFocal = index === focalIndex;
        const isStrong = hub.strength > 0.85;
        const pulse = reduced
          ? 1
          : 0.85 + Math.sin(elapsed * 1.1 + index) * (isFocal ? 0.2 : 0.1);

        if (isFocal) {
          const bloomR = 18 * scale * pulse;
          const g = ctx.createRadialGradient(x, y, 0, x, y, bloomR);
          g.addColorStop(0, `rgba(14, 210, 100, ${0.2 + (reduced ? 0 : Math.sin(elapsed * 1.2) * 0.06)})`);
          g.addColorStop(0.4, 'rgba(14, 210, 100, 0.07)');
          g.addColorStop(1, 'rgba(14, 210, 100, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, bloomR, 0, Math.PI * 2);
          ctx.fill();
        } else if (isStrong) {
          ctx.fillStyle = 'rgba(14,210,100,0.08)';
          ctx.beginPath();
          ctx.arc(x, y, 10 * scale, 0, Math.PI * 2);
          ctx.fill();
        }

        const radius = isFocal ? 3.8 : isStrong ? 2.4 : 1.7;
        ctx.beginPath();
        ctx.arc(x, y, radius * pulse, 0, Math.PI * 2);
        ctx.fillStyle = isFocal
          ? 'rgba(65,235,145,0.95)'
          : isStrong
            ? 'rgba(65,235,145,0.72)'
            : 'rgba(220,245,230,0.42)';
        ctx.fill();

        if (isFocal) {
          ctx.strokeStyle = 'rgba(105, 233, 163, 0.35)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x - 7 * scale, y);
          ctx.lineTo(x + 7 * scale, y);
          ctx.moveTo(x, y - 7 * scale);
          ctx.lineTo(x, y + 7 * scale);
          ctx.stroke();
        }
      });

      ctx.restore();
      if (!reduced) frame = requestAnimationFrame(draw);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [density, reduceMotion]);

  return <canvas ref={canvasRef} className={`living-motif ${className}`} aria-hidden="true" />;
}
