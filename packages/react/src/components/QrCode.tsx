import qrcode from 'qrcode-generator';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Copy, DirectSend, Scan, TickCircle } from '../icons';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

/*
 * Figma: "QR code preview" (V-TPE · QR · Code preview / Payment link created dialog): dotted
 * Primary 600 modules, the three finder patterns as yellow rings around a navy diamond, the coin
 * logo in the middle, on a white tile inside a Primary 50 well.
 * Improvement: it is a real, scannable QR (error correction H, so the centre logo is safe), drawn
 * as SVG so it stays crisp and exports cleanly; download as SVG or PNG.
 */
export interface QrCodeProps {
  value: string;
  /** Rendered size in px. */
  size?: number;
  /** Accessible description, e.g. "QR code for pay.mizaniya.dz/l/link-x4f2". */
  label?: string;
  /** Show the coin mark in the centre. */
  logo?: boolean;
  className?: string;
}

function matrix(value: string) {
  const qr = qrcode(0, 'H');
  qr.addData(value);
  qr.make();
  const n = qr.getModuleCount();
  return { n, dark: (r: number, c: number) => qr.isDark(r, c) };
}

const inFinder = (r: number, c: number, n: number) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);

export function QrCode({ value, size = 200, label, logo = true, className }: QrCodeProps) {
  const { n, dark } = useMemo(() => matrix(value), [value]);
  const q = 2; // quiet zone in modules
  const vb = n + q * 2;
  const mid = n / 2;
  const logoR = n * 0.11;
  const dots: string[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!dark(r, c) || inFinder(r, c, n)) continue;
      if (logo && Math.hypot(r + 0.5 - mid, c + 0.5 - mid) < logoR + 1.2) continue;
      dots.push(`M${c + q + 0.5} ${r + q + 0.5}m-0.42 0a0.42 0.42 0 1 0 0.84 0a0.42 0.42 0 1 0 -0.84 0`);
    }
  }
  const finders: [number, number][] = [
    [0, 0],
    [0, n - 7],
    [n - 7, 0],
  ];
  return (
    <svg
      viewBox={`0 0 ${vb} ${vb}`}
      width={size}
      height={size}
      role="img"
      aria-label={label ?? `QR code for ${value}`}
      className={cn('shrink-0', className)}
      shapeRendering="geometricPrecision"
    >
      <rect width={vb} height={vb} rx={1.5} fill="#ffffff" />
      <path d={dots.join('')} fill="#1F4E67" />
      {finders.map(([r, c]) => (
        <g key={`${r}-${c}`} transform={`translate(${c + q + 3.5} ${r + q + 3.5})`}>
          <circle r={3} fill="none" stroke="#F8E91D" strokeWidth={1} />
          <rect x={-1.25} y={-1.25} width={2.5} height={2.5} rx={0.35} transform="rotate(45)" fill="#1F4E67" />
        </g>
      ))}
      {logo && (
        <g transform={`translate(${mid + q} ${mid + q})`}>
          <circle r={logoR + 0.4} fill="#ffffff" />
          <ellipse cy={0.9} rx={logoR * 0.85} ry={logoR * 0.42} fill="#183B4E" />
          <ellipse cy={-0.1} rx={logoR * 0.85} ry={logoR * 0.42} fill="#2F769D" />
          <ellipse cy={-1.1} rx={logoR * 0.85} ry={logoR * 0.42} fill="#F8E91D" stroke="#183B4E" strokeWidth={0.25} />
        </g>
      )}
    </svg>
  );
}

/** Serialises the QR as an SVG file and triggers a download (PNG via `format: 'png'`). */
export async function downloadQr(svg: SVGSVGElement, filename: string, format: 'svg' | 'png' = 'png') {
  const xml = new XMLSerializer().serializeToString(svg);
  const svgUrl = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml' }));
  const save = (href: string, ext: string) => {
    const a = document.createElement('a');
    a.href = href;
    a.download = `${filename}.${ext}`;
    a.click();
  };
  if (format === 'svg') {
    save(svgUrl, 'svg');
    setTimeout(() => URL.revokeObjectURL(svgUrl), 1000);
    return;
  }
  const img = new Image();
  img.src = svgUrl;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  canvas.getContext('2d')!.drawImage(img, 0, 0, 1024, 1024);
  URL.revokeObjectURL(svgUrl);
  save(canvas.toDataURL('image/png'), 'png');
}

export interface QrShareCardProps {
  /** The public link the QR encodes. */
  url: string;
  title?: string;
  description?: string;
  /** File name for "Download QR" (no extension). */
  filename?: string;
  onShareEmail?: () => void;
  className?: string;
}

/**
 * Figma "QR code preview" card: link with copy, QR in a tinted well, Share via email +
 * Download QR. Copy shows a confirmed state and announces it.
 */
export function QrShareCard({ url, title = 'QR code preview', description = 'What your customers scan', filename = 'mizaniya-qr', onShareEmail, className }: QrShareCardProps) {
  const [copied, setCopied] = useState(false);
  const [wrap, setWrap] = useState<HTMLDivElement | null>(null);
  const t = useMizTransition(transitions.snappy);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      /* clipboard blocked: still show the link selected */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  const btn = 'focus-ring inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-[10px] border border-border-default bg-bg-canvas px-3 text-[13px] font-medium leading-normal text-gray-800 hover:bg-gray-50';
  return (
    <section className={cn('flex flex-col gap-4 rounded-2xl border border-border-default bg-bg-canvas p-5', className)} aria-label={title}>
      <div className="leading-normal">
        <h2 className="text-[16px] font-semibold text-gray-900">{title}</h2>
        <p className="text-[13px] text-gray-500">{description}</p>
      </div>
      <div className="flex min-w-0 items-center justify-center gap-1.5">
        <a href={url} target="_blank" rel="noreferrer" className="focus-ring truncate rounded text-[13px] leading-normal text-primary-500 underline-offset-2 hover:underline">
          {url}
        </a>
        <button type="button" onClick={copy} aria-label={copied ? 'Link copied' : 'Copy link'} className="focus-ring inline-flex size-7 shrink-0 items-center justify-center rounded-md text-gray-500 hover:bg-gray-50 hover:text-gray-800">
          <motion.span key={String(copied)} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={t} className="inline-flex">
            {copied ? <TickCircle size={16} className="text-success-500" /> : <Copy size={16} />}
          </motion.span>
        </button>
        <span className="sr-only" role="status">
          {copied ? 'Link copied to clipboard' : ''}
        </span>
      </div>
      <div ref={setWrap} className="flex justify-center rounded-xl bg-primary-50 p-5">
        <div className="rounded-xl bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.06)]">
          <QrCode value={url} size={180} />
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="button" className={btn} onClick={onShareEmail ?? (() => window.open(`mailto:?subject=${encodeURIComponent('Payment link')}&body=${encodeURIComponent(url)}`))}>
          <DirectSend size={18} aria-hidden />
          Share via email
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => {
            const svg = wrap?.querySelector('svg');
            if (svg) void downloadQr(svg, filename);
          }}
        >
          <Scan size={18} aria-hidden />
          Download QR
        </button>
      </div>
    </section>
  );
}
