import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Send, X } from "lucide-react";

interface LinkItem {
  id: string;
  name: string;
  caption: string;
  url: string;
  renderIcon: (ctx: CanvasRenderingContext2D, s: number) => void;
}

interface IconUserData {
  slotIndex: number;
  item: LinkItem;
  normal: THREE.Vector3;
  localQuat: THREE.Quaternion;
  flatten: number;
  popScale: number;
  phase?: number;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

const ITEMS: LinkItem[] = [
  {
    id: "links",
    name: "Links",
    caption: "Drag to spin the globe.\nRelease to zoom any icon!",
    url: "https://github.com/",
    renderIcon(ctx, s) {
      const pad = s * 0.085;
      const size = s - pad * 2;
      const grad = ctx.createLinearGradient(pad, s - pad, s - pad, pad);
      grad.addColorStop(0.0, "#06B6D4");
      grad.addColorStop(0.55, "#38BDF8");
      grad.addColorStop(1.0, "#2563EB");

      ctx.fillStyle = grad;
      drawRoundedRectPath(ctx, pad, pad, size, size, s * 0.22);
      ctx.fill();

      const c = s / 2;
      const gr = s * 0.255;
      ctx.strokeStyle = "#0A0A0A";
      ctx.lineWidth = s * 0.038;

      ctx.beginPath();
      ctx.arc(c, c, gr, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(c, c, gr * 0.48, gr, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(c - gr, c);
      ctx.lineTo(c + gr, c);
      ctx.moveTo(c - gr * 0.86, c - gr * 0.5);
      ctx.lineTo(c + gr * 0.86, c - gr * 0.5);
      ctx.moveTo(c - gr * 0.86, c + gr * 0.5);
      ctx.lineTo(c + gr * 0.86, c + gr * 0.5);
      ctx.stroke();
    },
  },
  {
    id: "spotify",
    name: "Spotify",
    caption: "Get to know my\nmusic taste.",
    url: "https://open.spotify.com/",
    renderIcon(ctx, s) {
      const c = s / 2;
      const r = s * 0.455;
      ctx.fillStyle = "#1ED760";
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#0A0A0A";
      ctx.lineCap = "round";

      ctx.lineWidth = s * 0.072;
      ctx.beginPath();
      ctx.moveTo(s * 0.25, s * 0.37);
      ctx.quadraticCurveTo(s * 0.52, s * 0.29, s * 0.77, s * 0.4);
      ctx.stroke();

      ctx.lineWidth = s * 0.06;
      ctx.beginPath();
      ctx.moveTo(s * 0.28, s * 0.51);
      ctx.quadraticCurveTo(s * 0.51, s * 0.44, s * 0.72, s * 0.54);
      ctx.stroke();

      ctx.lineWidth = s * 0.049;
      ctx.beginPath();
      ctx.moveTo(s * 0.31, s * 0.64);
      ctx.quadraticCurveTo(s * 0.5, s * 0.58, s * 0.67, s * 0.665);
      ctx.stroke();
    },
  },
  {
    id: "github",
    name: "Github",
    caption: "Where I ship\ncode & late-night\nexperiments.",
    url: "https://github.com/",
    renderIcon(ctx, s) {
      const c = s / 2;
      const r = s * 0.455;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillStyle = "#0A0A0A";
      const scale = (r * 2) / 24;
      ctx.translate(c - 12 * scale, c - 11.4 * scale);
      ctx.scale(scale, scale);
      const p = new Path2D(
        "M12 1.2C6.04 1.2 1.2 6.04 1.2 12c0 4.78 3.09 8.83 7.38 10.26.54.1.74-.23.74-.52 0-.26-.01-1.1-.01-2.01-3 .65-3.63-1.27-3.63-1.27-.49-1.25-1.2-1.58-1.2-1.58-.98-.67.07-.66.07-.66 1.08.08 1.65 1.11 1.65 1.11.96 1.65 2.52 1.17 3.14.9.1-.7.38-1.17.68-1.44-2.4-.27-4.92-1.2-4.92-5.34 0-1.18.42-2.15 1.11-2.9-.11-.27-.48-1.37.11-2.86 0 0 .91-.29 2.97 1.11a10.3 10.3 0 0 1 2.7-.36c.92 0 1.84.12 2.7.36 2.06-1.4 2.97-1.11 2.97-1.11.59 1.49.22 2.59.11 2.86.69.75 1.11 1.72 1.11 2.9 0 4.15-2.53 5.06-4.94 5.33.39.34.73 1 .73 2.02 0 1.46-.01 2.63-.01 2.99 0 .29.2.63.75.52 4.28-1.43 7.37-5.48 7.37-10.26C22.8 6.04 17.96 1.2 12 1.2z"
      );
      ctx.fill(p);
      ctx.restore();
    },
  },
  {
    id: "linkedin",
    name: "Linkedin",
    caption: "Connect with me\nprofessionally.",
    url: "https://www.linkedin.com/",
    renderIcon(ctx, s) {
      const c = s / 2;
      const r = s * 0.455;
      ctx.fillStyle = "#0A66C2";
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(s * 0.335, s * 0.315, s * 0.048, 0, Math.PI * 2);
      ctx.fill();
      drawRoundedRectPath(ctx, s * 0.295, s * 0.405, s * 0.08, s * 0.295, s * 0.015);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(s * 0.445, s * 0.405);
      ctx.lineTo(s * 0.522, s * 0.405);
      ctx.lineTo(s * 0.522, s * 0.448);
      ctx.bezierCurveTo(s * 0.555, s * 0.405, s * 0.6, s * 0.395, s * 0.642, s * 0.408);
      ctx.bezierCurveTo(s * 0.705, s * 0.425, s * 0.725, s * 0.48, s * 0.725, s * 0.555);
      ctx.lineTo(s * 0.725, s * 0.7);
      ctx.lineTo(s * 0.645, s * 0.7);
      ctx.lineTo(s * 0.645, s * 0.56);
      ctx.bezierCurveTo(s * 0.645, s * 0.515, s * 0.63, s * 0.475, s * 0.585, s * 0.475);
      ctx.bezierCurveTo(s * 0.54, s * 0.475, s * 0.525, s * 0.508, s * 0.525, s * 0.558);
      ctx.lineTo(s * 0.525, s * 0.7);
      ctx.lineTo(s * 0.445, s * 0.7);
      ctx.closePath();
      ctx.fill();
    },
  },
  {
    id: "reddit",
    name: "Reddit",
    caption: "Lurking in tech\n& gaming\ncommunities.",
    url: "https://www.reddit.com/",
    renderIcon(ctx, s) {
      const c = s / 2;
      const r = s * 0.455;
      ctx.fillStyle = "#FF4500";
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(s * 0.27, s * 0.49, s * 0.068, 0, Math.PI * 2);
      ctx.arc(s * 0.73, s * 0.49, s * 0.068, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = s * 0.032;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(c, s * 0.39);
      ctx.lineTo(s * 0.545, s * 0.235);
      ctx.lineTo(s * 0.655, s * 0.26);
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(s * 0.675, s * 0.265, s * 0.048, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(c, s * 0.555, s * 0.245, s * 0.175, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#FF4500";
      ctx.beginPath();
      ctx.arc(s * 0.405, s * 0.535, s * 0.038, 0, Math.PI * 2);
      ctx.arc(s * 0.595, s * 0.535, s * 0.038, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#FF4500";
      ctx.lineWidth = s * 0.028;
      ctx.beginPath();
      ctx.arc(c, s * 0.575, s * 0.095, 0.22 * Math.PI, 0.78 * Math.PI);
      ctx.stroke();
    },
  },
  {
    id: "omdena",
    name: "Omdena",
    caption: "Collaborative\nAI & open\nprojects.",
    url: "https://www.omdena.com/",
    renderIcon(ctx, s) {
      const c = s / 2;
      const r = s * 0.455;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineCap = "round";
      ctx.strokeStyle = "#2E4CC7";
      ctx.lineWidth = s * 0.072;
      ctx.beginPath();
      ctx.arc(c, c, s * 0.305, -0.15 * Math.PI, 1.55 * Math.PI);
      ctx.stroke();

      ctx.strokeStyle = "#34B878";
      ctx.lineWidth = s * 0.072;
      ctx.beginPath();
      ctx.arc(c, c, s * 0.185, -0.25 * Math.PI, 1.48 * Math.PI);
      ctx.stroke();

      const dots = [
        { x: 0.49, y: 0.49, rad: 0.055, col: "#2E4CC7" },
        { x: 0.58, y: 0.4, rad: 0.036, col: "#2E4CC7" },
        { x: 0.53, y: 0.58, rad: 0.028, col: "#F59E0B" },
        { x: 0.41, y: 0.43, rad: 0.032, col: "#F59E0B" },
        { x: 0.65, y: 0.34, rad: 0.028, col: "#8B5CF6" },
        { x: 0.72, y: 0.27, rad: 0.024, col: "#A855F7" },
        { x: 0.74, y: 0.37, rad: 0.022, col: "#EC4899" },
        { x: 0.63, y: 0.22, rad: 0.022, col: "#F59E0B" },
        { x: 0.8, y: 0.22, rad: 0.017, col: "#EC4899" },
      ];
      for (const d of dots) {
        ctx.fillStyle = d.col;
        ctx.beginPath();
        ctx.arc(s * d.x, s * d.y, s * d.rad, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  },
  {
    id: "leetcode",
    name: "Leetcode",
    caption: "Sharpening DSA\n& competitive\nproblem solving.",
    url: "https://leetcode.com/",
    renderIcon(ctx, s) {
      const c = s / 2;
      const r = s * 0.455;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.strokeStyle = "#141414";
      ctx.lineWidth = s * 0.068;
      ctx.beginPath();
      ctx.moveTo(s * 0.56, s * 0.23);
      ctx.lineTo(s * 0.35, s * 0.44);
      ctx.stroke();

      ctx.strokeStyle = "#FFA116";
      ctx.lineWidth = s * 0.068;
      ctx.beginPath();
      ctx.moveTo(s * 0.63, s * 0.42);
      ctx.lineTo(s * 0.52, s * 0.31);
      ctx.quadraticCurveTo(s * 0.47, s * 0.26, s * 0.41, s * 0.32);
      ctx.lineTo(s * 0.29, s * 0.44);
      ctx.quadraticCurveTo(s * 0.23, s * 0.5, s * 0.29, s * 0.56);
      ctx.lineTo(s * 0.41, s * 0.68);
      ctx.quadraticCurveTo(s * 0.47, s * 0.74, s * 0.53, s * 0.68);
      ctx.lineTo(s * 0.64, s * 0.57);
      ctx.stroke();

      ctx.strokeStyle = "#B3B3B3";
      ctx.lineWidth = s * 0.062;
      ctx.beginPath();
      ctx.moveTo(s * 0.44, s * 0.5);
      ctx.lineTo(s * 0.71, s * 0.5);
      ctx.stroke();
    },
  },
  {
    id: "lastfm",
    name: "Last.fm",
    caption: "Tracking every\nlate-night music\nloop.",
    url: "https://www.last.fm/",
    renderIcon(ctx, s) {
      const c = s / 2;
      const r = s * 0.455;
      ctx.fillStyle = "#D51007";
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = s * 0.074;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.beginPath();
      ctx.arc(s * 0.365, s * 0.51, s * 0.13, 0.2 * Math.PI, 1.95 * Math.PI);
      ctx.lineTo(s * 0.495, s * 0.635);
      ctx.bezierCurveTo(s * 0.53, s * 0.64, s * 0.57, s * 0.38, s * 0.675, s * 0.385);
      ctx.bezierCurveTo(s * 0.755, s * 0.39, s * 0.77, s * 0.445, s * 0.74, s * 0.47);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(s * 0.62, s * 0.49);
      ctx.bezierCurveTo(s * 0.72, s * 0.51, s * 0.77, s * 0.54, s * 0.76, s * 0.6);
      ctx.bezierCurveTo(s * 0.75, s * 0.65, s * 0.66, s * 0.665, s * 0.59, s * 0.625);
      ctx.stroke();
    },
  },
  {
    id: "instagram",
    name: "Instagram",
    caption: "Snapshots from\nSVNIT campus\n& life.",
    url: "https://www.instagram.com/",
    renderIcon(ctx, s) {
      const pad = s * 0.085;
      const size = s - pad * 2;
      const grad = ctx.createLinearGradient(pad, s - pad, s - pad, pad);
      grad.addColorStop(0.0, "#FEDA75");
      grad.addColorStop(0.25, "#FA7E1E");
      grad.addColorStop(0.55, "#D62976");
      grad.addColorStop(0.8, "#962FBF");
      grad.addColorStop(1.0, "#4F5BD5");

      ctx.fillStyle = grad;
      drawRoundedRectPath(ctx, pad, pad, size, size, s * 0.22);
      ctx.fill();

      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = s * 0.058;
      drawRoundedRectPath(ctx, s * 0.23, s * 0.23, s * 0.54, s * 0.54, s * 0.14);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(s * 0.5, s * 0.5, s * 0.135, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(s * 0.655, s * 0.345, s * 0.036, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  {
    id: "hackerrank",
    name: "Hackerrank",
    caption: "First-year C/C++\n& problem\nwarmups.",
    url: "https://www.hackerrank.com/",
    renderIcon(ctx, s) {
      const pad = s * 0.085;
      const size = s - pad * 2;
      ctx.fillStyle = "#1B2028";
      drawRoundedRectPath(ctx, pad, pad, size, size, s * 0.22);
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      drawRoundedRectPath(ctx, s * 0.22, s * 0.27, s * 0.095, s * 0.46, s * 0.018);
      ctx.fill();
      drawRoundedRectPath(ctx, s * 0.44, s * 0.27, s * 0.095, s * 0.46, s * 0.018);
      ctx.fill();
      ctx.fillRect(s * 0.25, s * 0.455, s * 0.26, s * 0.09);

      ctx.fillStyle = "#00EA64";
      drawRoundedRectPath(ctx, s * 0.58, s * 0.27, s * 0.2, s * 0.46, s * 0.02);
      ctx.fill();
    },
  },
  {
    id: "letterboxd",
    name: "Letterboxd",
    caption: "Movies I watch\nafter finishing\na build.",
    url: "https://letterboxd.com/",
    renderIcon(ctx, s) {
      const x = s * 0.06;
      const y = s * 0.22;
      const w = s * 0.88;
      const h = s * 0.56;
      ctx.fillStyle = "#14181C";
      drawRoundedRectPath(ctx, x, y, w, h, h * 0.5);
      ctx.fill();

      const cr = s * 0.132;
      const cy = s * 0.5;
      ctx.fillStyle = "#FF8000";
      ctx.beginPath();
      ctx.arc(s * 0.295, cy, cr, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#00E054";
      ctx.beginPath();
      ctx.arc(s * 0.5, cy, cr, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#40BCF4";
      ctx.beginPath();
      ctx.arc(s * 0.705, cy, cr, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  {
    id: "youtube",
    name: "Youtube",
    caption: "Yup I have a\nchannel.",
    url: "https://www.youtube.com/",
    renderIcon(ctx, s) {
      const x = s * 0.07;
      const y = s * 0.2;
      const w = s * 0.86;
      const h = s * 0.6;
      ctx.fillStyle = "#FF0000";
      ctx.beginPath();
      ctx.moveTo(x + w * 0.18, y);
      ctx.quadraticCurveTo(x + w * 0.5, y - s * 0.015, x + w * 0.82, y);
      ctx.quadraticCurveTo(x + w, y + h * 0.04, x + w, y + h * 0.5);
      ctx.quadraticCurveTo(x + w, y + h * 0.96, x + w * 0.82, y + h);
      ctx.quadraticCurveTo(x + w * 0.5, y + h + s * 0.015, x + w * 0.18, y + h);
      ctx.quadraticCurveTo(x, y + h * 0.96, x, y + h * 0.5);
      ctx.quadraticCurveTo(x, y + h * 0.04, x + w * 0.18, y);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.moveTo(s * 0.425, s * 0.365);
      ctx.lineTo(s * 0.655, s * 0.5);
      ctx.lineTo(s * 0.425, s * 0.635);
      ctx.closePath();
      ctx.fill();
    },
  },
  {
    id: "gmail",
    name: "Gmail",
    caption: "Drop a direct\nmail anytime.",
    url: "mailto:ved.patel@svnit-builder.dev",
    renderIcon(ctx, s) {
      const topY = s * 0.24;
      const botY = s * 0.78;
      const leftX = s * 0.09;
      const rightX = s * 0.91;
      const legW = s * 0.18;
      const midX = s * 0.5;
      const midDip = s * 0.57;

      ctx.fillStyle = "#4285F4";
      drawRoundedRectPath(
        ctx,
        leftX,
        topY + s * 0.06,
        legW,
        botY - topY - s * 0.06,
        s * 0.045
      );
      ctx.fill();

      ctx.fillStyle = "#34A853";
      drawRoundedRectPath(
        ctx,
        rightX - legW,
        topY + s * 0.06,
        legW,
        botY - topY - s * 0.06,
        s * 0.045
      );
      ctx.fill();

      ctx.fillStyle = "#EA4335";
      ctx.beginPath();
      ctx.moveTo(leftX + s * 0.03, topY + s * 0.02);
      ctx.lineTo(midX, midDip - s * 0.12);
      ctx.lineTo(midX, midDip + s * 0.07);
      ctx.lineTo(leftX + legW, topY + s * 0.22);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.arc(leftX + legW * 0.5, topY + s * 0.09, legW * 0.5, Math.PI, 0);
      ctx.fill();

      ctx.fillStyle = "#FBBC05";
      ctx.beginPath();
      ctx.moveTo(rightX - s * 0.03, topY + s * 0.02);
      ctx.lineTo(midX, midDip - s * 0.12);
      ctx.lineTo(midX, midDip + s * 0.07);
      ctx.lineTo(rightX - legW, topY + s * 0.22);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#C5221F";
      ctx.beginPath();
      ctx.arc(rightX - legW * 0.5, topY + s * 0.09, legW * 0.5, Math.PI, 0);
      ctx.fill();
    },
  },
  {
    id: "huggingface",
    name: "HuggingFace",
    caption: "Exploring open\nAI models.",
    url: "https://huggingface.co/",
    renderIcon(ctx, s) {
      const c = s / 2;
      const r = s * 0.35;

      ctx.fillStyle = "#FFD21E";
      ctx.strokeStyle = "#18181B";
      ctx.lineWidth = s * 0.036;
      ctx.beginPath();
      ctx.arc(c, s * 0.46, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(s * 0.39, s * 0.41, s * 0.048, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(s * 0.61, s * 0.41, s * 0.048, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();

      ctx.fillStyle = "#FF8C42";
      ctx.beginPath();
      ctx.ellipse(s * 0.29, s * 0.49, s * 0.055, s * 0.036, 0, 0, Math.PI * 2);
      ctx.ellipse(s * 0.71, s * 0.49, s * 0.055, s * 0.036, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#7F1D1D";
      ctx.beginPath();
      ctx.arc(c, s * 0.49, s * 0.145, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FFD21E";
      ctx.beginPath();
      ctx.ellipse(s * 0.26, s * 0.72, s * 0.11, s * 0.085, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(s * 0.74, s * 0.72, s * 0.11, s * 0.085, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    },
  },
];

export const OrbitalLinksSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cursorDotRef = useRef<HTMLDivElement | null>(null);

  const [focusedItem, setFocusedItem] = useState<LinkItem>(ITEMS[0]);
  const [overlayVisible, setOverlayVisible] = useState(true);
  const [preDot, setPreDot] = useState(false);
  const [isRotating, setIsRotating] = useState(false);

  const [msgOpen, setMsgOpen] = useState(false);
  const [sent, setSent] = useState(false);

  const lastOverlayRef = useRef(true);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const initW = Math.max(1, container.clientWidth);
    const initH = Math.max(1, container.clientHeight);
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initW, initH);
    renderer.setClearColor(new THREE.Color("#0A0A0A"), 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, initW / initH, 0.1, 100);

    const SPHERE_RADIUS = 2.75;
    const ICON_SIZE = 1.08;
    const BASE_CAM_Z = 8.45;
    const FOCUS_CAM_Z = 5.25;

    const sphereGroup = new THREE.Group();
    scene.add(sphereGroup);

    // 1. Geodesic Sphere of 42 Vertices
    const ico = new THREE.IcosahedronGeometry(1, 1);
    const posAttr = ico.getAttribute("position");
    const uniqueMap = new Map<string, THREE.Vector3>();
    const vertices42: THREE.Vector3[] = [];

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const vz = posAttr.getZ(i);
      const key = `${vx.toFixed(4)}_${vy.toFixed(4)}_${vz.toFixed(4)}`;
      if (!uniqueMap.has(key)) {
        const unit = new THREE.Vector3(vx, vy, vz).normalize();
        uniqueMap.set(key, unit);
        vertices42.push(unit);
      }
    }
    ico.dispose();

    // 2. High-res CanvasTextures
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const textures = ITEMS.map((item) => {
      const texCanvas = document.createElement("canvas");
      texCanvas.width = 512;
      texCanvas.height = 512;
      const ctx = texCanvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, 512, 512);
        item.renderIcon(ctx, 512);
      }
      const tex = new THREE.CanvasTexture(texCanvas);
      tex.anisotropy = maxAniso;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
      return tex;
    });

    // 3. GLSL Shaders
    const vertexShader = `
      uniform float uRadius;
      uniform float uFlatten;
      uniform float uPopScale;
      uniform float uTime;
      uniform float uPhase;
      uniform vec2 uVelocity;
      uniform vec3 uSphereCenterView;

      varying vec2 vUv;
      varying float vFacing;

      void main() {
        vUv = uv;

        float r = length(position.xy);
        float theta = r / uRadius;

        vec3 spherePos;
        vec3 sphereNormal;
        if (r > 0.0001) {
          vec2 dir = position.xy / r;
          spherePos = vec3(
            dir.x * sin(theta) * uRadius,
            dir.y * sin(theta) * uRadius,
            (cos(theta) - 1.0) * uRadius
          );
          sphereNormal = normalize(vec3(
            dir.x * sin(theta),
            dir.y * sin(theta),
            cos(theta)
          ));
        } else {
          spherePos = vec3(0.0);
          sphereNormal = vec3(0.0, 0.0, 1.0);
        }

        float organic = 1.0 - uFlatten;
        vec3 floatOffset = vec3(
          sin(uTime * 1.4 + uPhase) * 0.055 * organic,
          cos(uTime * 1.2 + uPhase * 1.3) * 0.055 * organic,
          sin(uTime * 1.7 + uPhase * 0.7) * 0.09 * organic
        );

        vec3 curvedScaled = spherePos * uPopScale + floatOffset;
        vec3 flatPos = vec3(position.xy * uPopScale, uFlatten * 0.24);
        vec3 localPos = mix(curvedScaled, flatPos, uFlatten);
        vec3 localNorm = normalize(mix(sphereNormal, vec3(0.0, 0.0, 1.0), uFlatten));

        vec4 viewPos = modelViewMatrix * vec4(localPos, 1.0);
        vec3 viewNorm = normalize(normalMatrix * localNorm);
        vFacing = dot(viewNorm, vec3(0.0, 0.0, 1.0));

        float speed = length(uVelocity);
        if (speed > 0.0001) {
          vec3 rel = viewPos.xyz - uSphereCenterView;
          vec2 velDir = uVelocity / speed;
          vec2 perp = vec2(-velDir.y, velDir.x);

          float along = dot(rel.xy, velDir);
          float across = dot(rel.xy, perp);
          float clampedSpeed = min(speed, 2.5);
          float frontWeight = smoothstep(-uRadius, uRadius, rel.z);

          viewPos.xy += velDir * along * (0.22 * clampedSpeed);
          viewPos.xy -= perp * across * (0.09 * clampedSpeed);
          viewPos.xy += velDir * (
            sin(across * 1.3) * 0.19 * clampedSpeed
            - (across * across) * 0.045 * clampedSpeed
          );
          viewPos.xy += uVelocity * (0.16 * frontWeight + 0.045 * (position.x + position.y));

          float r2 = dot(rel.xy, rel.xy);
          viewPos.xy += rel.xy * (0.015 * clampedSpeed * r2);
        }

        gl_Position = projectionMatrix * viewPos;
      }
    `;

    const fragmentShader = `
      uniform sampler2D uMap;
      uniform vec3 uBgColor;
      uniform float uFlatten;
      uniform float uDim;

      varying vec2 vUv;
      varying float vFacing;

      void main() {
        vec4 tex = texture2D(uMap, vUv);
        if (tex.a < 0.015) discard;

        float rimFade = smoothstep(-0.22, 0.28, vFacing);
        rimFade = mix(rimFade, 1.0, uFlatten);
        if (rimFade < 0.01) discard;

        float alpha = tex.a * rimFade * mix(1.0, uDim, 1.0 - uFlatten);
        vec3 col = mix(uBgColor, tex.rgb, rimFade);
        gl_FragColor = vec4(col, alpha);
      }
    `;

    const sharedGeometry = new THREE.PlaneGeometry(ICON_SIZE, ICON_SIZE, 22, 22);
    const sharedSphereCenterView = new THREE.Vector3();
    const bgColor = new THREE.Color("#0A0A0A");
    const iconMeshes: THREE.Mesh[] = [];

    const upRef = new THREE.Vector3(0, 1, 0);
    const altUpRef = new THREE.Vector3(0, 0, 1);

    vertices42.forEach((normal, idx) => {
      const itemIndex = idx % ITEMS.length;
      const item = ITEMS[itemIndex];

      const refUp = Math.abs(normal.y) < 0.99 ? upRef : altUpRef;
      const tangent = new THREE.Vector3().crossVectors(refUp, normal).normalize();
      const bitangent = new THREE.Vector3().crossVectors(normal, tangent).normalize();

      const basis = new THREE.Matrix4().makeBasis(tangent, bitangent, normal);
      const localQuat = new THREE.Quaternion().setFromRotationMatrix(basis);

      const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uMap: { value: textures[itemIndex] },
          uRadius: { value: SPHERE_RADIUS },
          uFlatten: { value: 0 },
          uPopScale: { value: 1 },
          uTime: { value: 0 },
          uPhase: { value: idx * 0.73 },
          uVelocity: { value: new THREE.Vector2(0, 0) },
          uSphereCenterView: { value: sharedSphereCenterView },
          uBgColor: { value: bgColor },
          uDim: { value: 1 },
        },
      });

      const mesh = new THREE.Mesh(sharedGeometry, material);
      mesh.position.copy(normal).multiplyScalar(SPHERE_RADIUS);
      mesh.quaternion.copy(localQuat);

      const data: IconUserData = {
        slotIndex: idx,
        item,
        normal: normal.clone(),
        localQuat: localQuat.clone(),
        flatten: 0,
        popScale: 1,
        phase: idx * 0.73,
      };
      mesh.userData = data;

      sphereGroup.add(mesh);
      iconMeshes.push(mesh);
    });

    // Start zoomed into "Links"
    let focusedMesh: THREE.Mesh | null = iconMeshes[0];
    const startData = focusedMesh.userData as IconUserData;
    const focusTargetQuat = startData.localQuat.clone().invert();
    sphereGroup.quaternion.copy(focusTargetQuat);
    startData.flatten = 1;
    startData.popScale = 1.55;

    let focusAmount = 1;
    camera.position.set(0, 0, FOCUS_CAM_Z);

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();

    let isPointerActive = false;
    let hasDraggedDistance = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;

    const trackballAxis = new THREE.Vector3(0, 1, 0);
    let angularSpeed = 0;
    const idleSpinQuat = new THREE.Quaternion();

    const velCurrent = new THREE.Vector2(0, 0);
    const velTarget = new THREE.Vector2(0, 0);
    const velDeriv = new THREE.Vector2(0, 0);

    let mouseX = -100;
    let mouseY = -100;
    let dotX = -100;
    let dotY = -100;
    let cursorVisible = false;

    // Center detection: icon with highest Z facing camera
    const findCenterClosestMesh = (): THREE.Mesh => {
      let bestMesh = iconMeshes[0];
      let bestDistSq = Infinity;
      const worldPos = new THREE.Vector3();
      const worldNorm = new THREE.Vector3();

      for (const m of iconMeshes) {
        const d = m.userData as IconUserData;
        worldNorm.copy(d.normal).applyQuaternion(sphereGroup.quaternion);
        if (worldNorm.z <= 0.05) continue;

        worldPos.copy(m.position).applyQuaternion(sphereGroup.quaternion);
        const distSq = worldPos.x * worldPos.x + worldPos.y * worldPos.y;
        if (distSq < bestDistSq) {
          bestDistSq = distSq;
          bestMesh = m;
        }
      }
      return bestMesh;
    };

    const applyTrackballDelta = (dx: number, dy: number) => {
      const dist = Math.hypot(dx, dy);
      if (dist < 0.01) return;

      const axis = new THREE.Vector3(dy, dx, 0).normalize();
      const angle = dist * 0.0056;
      const deltaQuat = new THREE.Quaternion().setFromAxisAngle(axis, angle);
      sphereGroup.quaternion.premultiply(deltaQuat).normalize();

      trackballAxis.copy(axis);
      angularSpeed = Math.min(0.11, dist * 0.0048);

      velTarget.x = THREE.MathUtils.clamp(dx * 0.072, -2.5, 2.5);
      velTarget.y = THREE.MathUtils.clamp(-dy * 0.072, -2.5, 2.5);
    };

    // 100% STRAIGHT & UPRIGHT TARGET (Original app orientation!)
    const enterFocus = (mesh: THREE.Mesh) => {
      const d = mesh.userData as IconUserData;
      focusedMesh = mesh;
      setFocusedItem(d.item);

      // Inverting localQuat brings the logo directly to (0,0,1) AND perfectly upright (0,1,0)!
      const uprightQuat = d.localQuat.clone().invert();
      if (sphereGroup.quaternion.dot(uprightQuat) < 0) {
        uprightQuat.set(
          -uprightQuat.x,
          -uprightQuat.y,
          -uprightQuat.z,
          -uprightQuat.w
        );
      }
      focusTargetQuat.copy(uprightQuat);

      angularSpeed = 0;

      const worldPos = mesh.position.clone().applyQuaternion(sphereGroup.quaternion);
      velTarget.set(
        THREE.MathUtils.clamp(-worldPos.x * 0.5, -1.2, 1.2),
        THREE.MathUtils.clamp(-worldPos.y * 0.5, -1.2, 1.2)
      );

      setPreDot(true);
      lastOverlayRef.current = false;
      setOverlayVisible(false);
    };

    const exitFocus = () => {
      if (!focusedMesh) return;
      velTarget.set((Math.random() - 0.5) * 0.45, 0.55);
      focusedMesh = null;
      setPreDot(false);
      lastOverlayRef.current = false;
      setOverlayVisible(false);
    };

    const tryPickIcon = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);

      const hits = raycaster.intersectObjects(iconMeshes, false);
      for (const hit of hits) {
        const m = hit.object as THREE.Mesh;
        const d = m.userData as IconUserData;
        const worldNorm = d.normal.clone().applyQuaternion(sphereGroup.quaternion);
        if (worldNorm.z > 0.12) {
          enterFocus(m);
          return;
        }
      }
      if (focusedMesh) exitFocus();
    };

    const ensureSectionCentered = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      if (Math.abs(rect.top) > 50) {
        containerRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const onMouseDown = (e: MouseEvent) => {
      ensureSectionCentered();
      isPointerActive = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      hasDraggedDistance = 0;
      setIsRotating(true);
      exitFocus();
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;

      if (!cursorVisible && cursorDotRef.current) {
        cursorVisible = true;
        dotX = mouseX;
        dotY = mouseY;
        cursorDotRef.current.style.opacity = "1";
      }

      if (!isPointerActive) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      hasDraggedDistance += Math.hypot(dx, dy);

      applyTrackballDelta(dx, dy);

      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };

    const onMouseUp = (e: MouseEvent) => {
      if (!isPointerActive) return;
      isPointerActive = false;
      setIsRotating(false);

      if (hasDraggedDistance > 6) {
        // ALWAYS AUTO-ZOOM CLOSEST ICON ON RELEASE!
        const centerMesh = findCenterClosestMesh();
        enterFocus(centerMesh);
      } else {
        tryPickIcon(e.clientX, e.clientY);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      ensureSectionCentered();
      const t = e.touches[0];
      isPointerActive = true;
      lastPointerX = t.clientX;
      lastPointerY = t.clientY;
      hasDraggedDistance = 0;
      setIsRotating(true);
      exitFocus();
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isPointerActive || e.touches.length !== 1) return;
      const t = e.touches[0];
      const dx = t.clientX - lastPointerX;
      const dy = t.clientY - lastPointerY;
      hasDraggedDistance += Math.hypot(dx, dy);

      applyTrackballDelta(dx, dy);

      lastPointerX = t.clientX;
      lastPointerY = t.clientY;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!isPointerActive) return;
      isPointerActive = false;
      setIsRotating(false);

      if (hasDraggedDistance > 8) {
        const centerMesh = findCenterClosestMesh();
        enterFocus(centerMesh);
      } else if (e.changedTouches.length > 0) {
        const t = e.changedTouches[0];
        tryPickIcon(t.clientX, t.clientY);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && focusedMesh) exitFocus();
    };

    window.addEventListener("contextmenu", onContextMenu);
    canvas.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    canvas.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("keydown", onKeyDown);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.033);
      lastTime = now;
      elapsed += dt;

      if (cursorVisible && cursorDotRef.current) {
        dotX += (mouseX - dotX) * (1 - Math.pow(0.001, dt));
        dotY += (mouseY - dotY) * (1 - Math.pow(0.001, dt));
        cursorDotRef.current.style.transform = `translate3d(${dotX - 3}px, ${dotY - 3}px, 0)`;
      }

      // Smooth exponential focus zoom (CANNOT STALL OR FREEZE)
      const targetFocus = focusedMesh ? 1 : 0;
      focusAmount = THREE.MathUtils.lerp(focusAmount, targetFocus, 1 - Math.pow(0.0001, dt));

      if (focusedMesh) {
        // Rotate smoothly until the logo is 100% straight and upright!
        sphereGroup.quaternion.slerp(focusTargetQuat, 1 - Math.pow(0.0001, dt));
        velTarget.multiplyScalar(Math.pow(0.85, dt * 60));

        const shouldShow = focusAmount > 0.65;
        if (shouldShow !== lastOverlayRef.current) {
          lastOverlayRef.current = shouldShow;
          setOverlayVisible(shouldShow);
        }
      } else if (!isPointerActive) {
        if (angularSpeed > 0.0016) {
          idleSpinQuat.setFromAxisAngle(trackballAxis, angularSpeed * dt * 60);
          sphereGroup.quaternion.premultiply(idleSpinQuat).normalize();
          angularSpeed *= Math.pow(0.935, dt * 60);
        } else {
          idleSpinQuat.setFromAxisAngle(
            new THREE.Vector3(0.18, 1, 0).normalize(),
            0.0013 * dt * 60
          );
          sphereGroup.quaternion.premultiply(idleSpinQuat).normalize();
        }
        velTarget.multiplyScalar(Math.pow(0.84, dt * 60));
      } else {
        velTarget.multiplyScalar(Math.pow(0.82, dt * 60));
      }

      // Rubber Deformation
      const springK = 195;
      const springD = 12.5;
      const ax = (velTarget.x - velCurrent.x) * springK - velDeriv.x * springD;
      const ay = (velTarget.y - velCurrent.y) * springK - velDeriv.y * springD;
      velDeriv.x += ax * dt;
      velDeriv.y += ay * dt;
      velCurrent.x += velDeriv.x * dt;
      velCurrent.y += velDeriv.y * dt;

      // Camera distance
      camera.position.z = THREE.MathUtils.lerp(BASE_CAM_Z, FOCUS_CAM_Z, focusAmount);

      camera.updateMatrixWorld();
      sharedSphereCenterView.set(0, 0, 0).applyMatrix4(camera.matrixWorldInverse);

      const centerCandidate = !focusedMesh ? findCenterClosestMesh() : null;
      const isPortrait = container.clientHeight > container.clientWidth;
      const focusedScaleTarget = isPortrait ? 1.25 : 1.55;

      for (let i = 0; i < iconMeshes.length; i++) {
        const m = iconMeshes[i];
        const d = m.userData as IconUserData;
        const isTarget = m === focusedMesh;
        const isCenterHover = m === centerCandidate;

        const targetFlat = isTarget ? 1 : 0;
        d.flatten = THREE.MathUtils.lerp(d.flatten, targetFlat, 1 - Math.pow(0.0001, dt));

        const targetPop = isTarget
          ? focusedScaleTarget
          : isCenterHover
          ? 1.18
          : focusedMesh
          ? 0.82
          : 0.96;
        d.popScale = THREE.MathUtils.lerp(d.popScale, targetPop, 1 - Math.pow(0.0002, dt));

        const mat = m.material as THREE.ShaderMaterial;
        mat.uniforms.uTime.value = elapsed;
        mat.uniforms.uFlatten.value = THREE.MathUtils.clamp(d.flatten, 0, 1);
        mat.uniforms.uPopScale.value = d.popScale;
        mat.uniforms.uDim.value = focusedMesh && !isTarget ? 0.55 : 1.0;
        mat.uniforms.uVelocity.value.copy(velCurrent);
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("contextmenu", onContextMenu);
      canvas.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      canvas.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
      sharedGeometry.dispose();
      textures.forEach((t) => t.dispose());
      iconMeshes.forEach((m) => (m.material as THREE.Material).dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <section
      id="links"
      ref={containerRef}
      className="relative h-[min(100svh,820px)] min-h-[540px] w-full overflow-hidden bg-[#0A0A0A] border-b border-white/10 select-none"
    >
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 h-full w-full block touch-none ${
          isRotating ? "cursor-grabbing" : "cursor-grab"
        }`}
      />

      <div
        ref={cursorDotRef}
        className="pointer-events-none absolute top-0 left-0 z-30 h-1.5 w-1.5 rounded-full bg-white opacity-0 transition-opacity duration-200"
      />

      <div className="pointer-events-none absolute top-6 left-1/2 -translate-x-1/2 z-20 rounded-full border border-white/10 bg-white/[0.05] px-4 py-1.5 text-[11px] font-mono text-zinc-300 backdrop-blur-md">
        {isRotating
          ? "SPINNING • RELEASE TO AUTO-ZOOM"
          : "DRAG TO SPIN • RELEASE TO AUTO-ZOOM"}
      </div>

      <div className="pointer-events-none absolute inset-0 z-20">
        <div
          className={`absolute top-[19%] left-[7%] sm:left-[9.5%] transition-all duration-300 ${
            overlayVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-2.5"
          }`}
        >
          <a
            href={focusedItem.url}
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-events-auto group inline-flex items-baseline gap-2.5 text-4xl sm:text-5xl font-extrabold tracking-tight text-white"
          >
            <span>{focusedItem.name}</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 sm:h-6 sm:w-6 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
            >
              <line x1="7" y1="17" x2="17" y2="7" />
              <polyline points="7 7 17 7 17 17" />
            </svg>
          </a>
        </div>

        <p
          className={`absolute right-[7%] sm:right-[11.5%] bottom-[22%] max-w-[155px] text-left text-[13px] sm:text-sm leading-snug text-white/90 whitespace-pre-line transition-all duration-300 delay-75 ${
            overlayVisible
              ? "opacity-95 translate-y-0"
              : "opacity-0 translate-y-2"
          }`}
        >
          {focusedItem.caption}
        </p>

        <a
          href={focusedItem.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${focusedItem.name}`}
          className={`absolute left-1/2 bottom-[11%] -translate-x-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-[#00E5FF] text-white transition-all duration-300 ${
            overlayVisible
              ? "pointer-events-auto opacity-100 scale-100 border-2 border-white shadow-[0_0_24px_rgba(0,229,255,0.45)] hover:scale-110"
              : preDot
              ? "pointer-events-none opacity-35 scale-[0.28] border-2 border-transparent"
              : "pointer-events-none opacity-0 scale-[0.2]"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`h-4 w-4 transition-opacity duration-200 ${
              overlayVisible ? "opacity-100" : "opacity-0"
            }`}
          >
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="7 7 17 7 17 17" />
          </svg>
        </a>

        <button
          onClick={() => {
            setSent(false);
            setMsgOpen(true);
          }}
          className="pointer-events-auto absolute bottom-6 right-6 inline-flex items-center gap-1.5 rounded-full border border-[#f7b538]/50 bg-[#f7b538]/15 px-4 py-2 text-xs font-medium text-[#f7b538] backdrop-blur-md transition hover:bg-[#f7b538] hover:text-black"
        >
          <Send className="h-3.5 w-3.5" />
          Direct Message
        </button>
      </div>

      {msgOpen && (
        <div
          onClick={() => setMsgOpen(false)}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-white/15 bg-[#111115] p-6"
          >
            <button
              onClick={() => setMsgOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {sent ? (
              <div className="py-10 text-center space-y-3">
                <p className="font-display text-3xl text-[#f7b538]">SENT!</p>
                <p className="text-sm text-zinc-400">
                  Thanks for reaching out to Ved!
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
                className="space-y-4"
              >
                <h3 className="text-xl font-bold text-white">Say Hey to Ved</h3>
                <input
                  required
                  placeholder="Your Name"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white outline-none focus:border-[#f7b538]"
                />
                <input
                  required
                  type="email"
                  placeholder="Your Email"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white outline-none focus:border-[#f7b538]"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Let's build something or queue up..."
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white outline-none focus:border-[#f7b538] resize-none"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#f7b538] py-2.5 text-xs font-bold uppercase tracking-wider text-black hover:opacity-90"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};