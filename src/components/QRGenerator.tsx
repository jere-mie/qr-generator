import { useState, useEffect, useRef, useCallback } from 'react';
import QRCodeStyling from 'qr-code-styling';
import type { DotType, CornerSquareType, CornerDotType } from 'qr-code-styling';

// ─── Types ────────────────────────────────────────────────────────────────────

interface QRSettings {
  data: string;
  size: number;
  margin: number;
  dotType: DotType;
  cornerSquareType: CornerSquareType;
  cornerDotType: CornerDotType;
  dotColor: string;
  gradientEnabled: boolean;
  gradientColor2: string;
  gradientType: 'linear' | 'radial';
  gradientRotation: number;
  bgColor: string;
  transparentBg: boolean;
  eyeColor: string;
  useCustomEyeColor: boolean;
  logoDataUrl: string;
  logoSize: number;
  logoMargin: number;
  errorLevel: 'L' | 'M' | 'Q' | 'H';
}

interface ExportSettings {
  format: 'png' | 'jpeg' | 'webp' | 'svg' | 'gif';
  quality: number;
  scale: number;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const DOT_TYPES: { value: DotType; label: string }[] = [
  { value: 'square', label: 'Square' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'extra-rounded', label: 'Puffy' },
  { value: 'dots', label: 'Dots' },
  { value: 'classy', label: 'Classy' },
  { value: 'classy-rounded', label: 'Classy+' },
];

const CORNER_TYPES: { value: CornerSquareType; label: string }[] = [
  { value: 'square', label: 'Square' },
  { value: 'dot', label: 'Dot' },
  { value: 'extra-rounded', label: 'Round' },
];

const CORNER_DOT_TYPES: { value: CornerDotType; label: string }[] = [
  { value: 'square', label: 'Square' },
  { value: 'dot', label: 'Dot' },
];

const ERROR_LEVELS = ['L', 'M', 'Q', 'H'] as const;

const FORMAT_OPTIONS: { value: ExportSettings['format']; label: string; ext: string }[] = [
  { value: 'png', label: 'PNG', ext: 'png' },
  { value: 'svg', label: 'SVG', ext: 'svg' },
  { value: 'jpeg', label: 'JPG', ext: 'jpg' },
  { value: 'webp', label: 'WebP', ext: 'webp' },
  { value: 'gif', label: 'GIF', ext: 'gif' },
];

const SCALE_OPTIONS = [
  { value: 1, label: '1×' },
  { value: 2, label: '2×' },
  { value: 4, label: '4×' },
];

const DEFAULT_SETTINGS: QRSettings = {
  data: 'https://jeremie.bornais.ca',
  size: 400,
  margin: 16,
  dotType: 'square',
  cornerSquareType: 'square',
  cornerDotType: 'square',
  dotColor: '#000000',
  gradientEnabled: false,
  gradientColor2: '#ff0000',
  gradientType: 'linear',
  gradientRotation: 45,
  bgColor: '#ffffff',
  transparentBg: false,
  eyeColor: '#ff0000',
  useCustomEyeColor: false,
  logoDataUrl: '',
  logoSize: 0.3,
  logoMargin: 5,
  errorLevel: 'H',
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function buildQROptions(s: QRSettings) {
  return {
    width: s.size,
    height: s.size,
    type: 'canvas' as const,
    data: s.data || 'https://jeremie.bornais.ca',
    qrOptions: { errorCorrectionLevel: s.errorLevel },
    dotsOptions: s.gradientEnabled
      ? {
          type: s.dotType,
          gradient: {
            type: s.gradientType,
            rotation: (s.gradientRotation * Math.PI) / 180,
            colorStops: [
              { offset: 0, color: s.dotColor },
              { offset: 1, color: s.gradientColor2 },
            ],
          },
        }
      : { type: s.dotType, color: s.dotColor },
    cornersSquareOptions: s.useCustomEyeColor
      ? { type: s.cornerSquareType, color: s.eyeColor }
      : { type: s.cornerSquareType },
    cornersDotOptions: s.useCustomEyeColor
      ? { type: s.cornerDotType, color: s.eyeColor }
      : { type: s.cornerDotType },
    backgroundOptions: s.transparentBg
      ? { color: 'transparent' }
      : { color: s.bgColor },
    image: s.logoDataUrl || undefined,
    imageOptions: {
      crossOrigin: 'anonymous' as const,
      margin: s.logoMargin,
      imageSize: s.logoSize,
      hideBackgroundDots: true,
    },
    margin: s.margin,
  };
}

// ─── Section Wrapper ──────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <div
        className="flex items-center gap-3 mb-3"
        style={{ color: 'var(--text-muted)' }}
      >
        <span
          className="text-[10px] font-bold tracking-[0.2em] uppercase"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {title}
        </span>
        <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
      </div>
      {children}
    </div>
  );
}

// ─── Pill Button Group ────────────────────────────────────────────────────────

function PillGroup<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              padding: '4px 10px',
              border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
              borderRadius: '3px',
              background: active ? 'var(--accent-dim)' : 'transparent',
              color: active ? 'var(--accent)' : 'var(--text-muted)',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              letterSpacing: '0.05em',
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

// ─── Slider ───────────────────────────────────────────────────────────────────

function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="mb-3">
      <div className="flex justify-between items-center mb-1.5">
        <span style={{ color: 'var(--text-muted)', fontSize: '11px', letterSpacing: '0.05em' }}>
          {label}
        </span>
        <span
          style={{
            color: 'var(--accent)',
            fontSize: '11px',
            fontFamily: 'var(--font-mono)',
            fontWeight: 600,
          }}
        >
          {value}{unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

// ─── Color Row ────────────────────────────────────────────────────────────────

function ColorRow({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 mb-2.5">
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} />
      <div className="flex-1">
        <div className="flex justify-between items-center">
          <span style={{ color: 'var(--text-muted)', fontSize: '11px', letterSpacing: '0.05em' }}>
            {label}
          </span>
          <span
            style={{ color: 'var(--text-dim)', fontSize: '10px', fontFamily: 'var(--font-mono)' }}
          >
            {value.toUpperCase()}
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Toggle ───────────────────────────────────────────────────────────────────

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className="flex items-center gap-2.5 mb-2"
      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
    >
      <div
        style={{
          width: '28px',
          height: '16px',
          borderRadius: '8px',
          background: checked ? 'var(--accent)' : 'var(--border)',
          position: 'relative',
          transition: 'background 0.2s ease',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '2px',
            left: checked ? '14px' : '2px',
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            background: '#fff',
            transition: 'left 0.2s ease',
          }}
        />
      </div>
      <span style={{ color: 'var(--text-muted)', fontSize: '11px', letterSpacing: '0.05em' }}>
        {label}
      </span>
    </button>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function QRGenerator() {
  const [settings, setSettings] = useState<QRSettings>(DEFAULT_SETTINGS);
  const [exportSettings, setExportSettings] = useState<ExportSettings>({
    format: 'png',
    quality: 0.92,
    scale: 2,
  });
  const [isExporting, setIsExporting] = useState(false);
  const [exportDone, setExportDone] = useState(false);
  const [logoFileName, setLogoFileName] = useState('');

  const qrContainerRef = useRef<HTMLDivElement>(null);
  const qrCodeRef = useRef<QRCodeStyling | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Init QR code once ──
  useEffect(() => {
    qrCodeRef.current = new QRCodeStyling(buildQROptions(settings));
    if (qrContainerRef.current) {
      qrContainerRef.current.innerHTML = '';
      qrCodeRef.current.append(qrContainerRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Update QR code on settings change (debounced) ──
  // Always recreates the instance so gradient/eye-color removal is properly applied
  const update = useCallback((s: QRSettings) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (!qrContainerRef.current) return;
      const newQR = new QRCodeStyling(buildQROptions(s));
      qrContainerRef.current.innerHTML = '';
      newQR.append(qrContainerRef.current);
      qrCodeRef.current = newQR;
    }, 120);
  }, []);

  const set = useCallback(
    <K extends keyof QRSettings>(key: K, value: QRSettings[K]) => {
      setSettings((prev) => {
        const next = { ...prev, [key]: value };
        update(next);
        return next;
      });
    },
    [update],
  );

  // ── Logo upload ──
  const handleLogo = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setLogoFileName(file.name);
      const reader = new FileReader();
      reader.onload = (ev) => {
        set('logoDataUrl', ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    },
    [set],
  );

  const removeLogo = useCallback(() => {
    set('logoDataUrl', '');
    setLogoFileName('');
  }, [set]);

  // ── Export ──
  const handleExport = useCallback(async () => {
    if (!qrCodeRef.current || isExporting) return;
    setIsExporting(true);
    setExportDone(false);

    try {
      const { format, quality, scale } = exportSettings;
      const exportSize = settings.size * scale;
      const fileName = `qr-${Date.now()}`;

      // Build export QR (separate instance to avoid preview flicker)
      const exportQR = new QRCodeStyling({
        ...buildQROptions({ ...settings, size: exportSize }),
      });

      if (format === 'svg') {
        await exportQR.download({ name: fileName, extension: 'svg' });
      } else if (format === 'gif') {
        // GIF: get PNG blob → canvas → gifenc
        const pngBlob = await exportQR.getRawData('png');
        if (!pngBlob) throw new Error('Failed to get PNG data');

        const img = new Image();
        const objUrl = URL.createObjectURL(pngBlob);
        img.src = objUrl;
        await new Promise<void>((res, rej) => {
          img.onload = () => res();
          img.onerror = () => rej(new Error('Image load failed'));
        });

        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(objUrl);

        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const { GIFEncoder, quantize, applyPalette } = await import('gifenc');
        const palette = quantize(imgData.data, 256);
        const index = applyPalette(imgData.data, palette);

        const gif = GIFEncoder();
        gif.writeFrame(index, canvas.width, canvas.height, { palette });
        gif.finish();

        const bytes = gif.bytes();
        const blob = new Blob([bytes], { type: 'image/gif' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${fileName}.gif`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      } else if (format === 'jpeg' || format === 'webp') {
        // Get PNG first, draw on canvas with white bg, re-encode
        const pngBlob = await exportQR.getRawData('png');
        if (!pngBlob) throw new Error('Failed to get PNG data');

        const img = new Image();
        const objUrl = URL.createObjectURL(pngBlob);
        img.src = objUrl;
        await new Promise<void>((res, rej) => {
          img.onload = () => res();
          img.onerror = () => rej();
        });

        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d')!;
        // White background for JPEG
        if (format === 'jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(objUrl);

        const mimeType = format === 'jpeg' ? 'image/jpeg' : 'image/webp';
        const ext = format === 'jpeg' ? 'jpg' : 'webp';
        canvas.toBlob(
          (blob) => {
            if (!blob) return;
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `${fileName}.${ext}`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 5000);
          },
          mimeType,
          quality,
        );
      } else {
        // PNG
        await exportQR.download({ name: fileName, extension: 'png' });
      }

      setExportDone(true);
      setTimeout(() => setExportDone(false), 2000);
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setIsExporting(false);
    }
  }, [exportSettings, isExporting, settings]);

  // ─── Render ───────────────────────────────────────────────────────────────

  const charCount = settings.data.length;

  return (
    <div
      className="min-h-screen"
      style={{ fontFamily: 'var(--font-mono)' }}
    >
      {/* ── HEADER ── */}
      <header
        className="border-b px-4 sm:px-8 py-5 flex items-center justify-between"
        style={{
          borderColor: 'var(--border)',
          background: 'rgba(10,10,10,0.9)',
          backdropFilter: 'blur(12px)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}
      >
        <div className="flex items-center gap-3">
          {/* Logo mark */}
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="4" fill="var(--accent)" fillOpacity="0.12" />
            <rect x="4" y="4" width="10" height="10" rx="1.5" fill="var(--accent)" />
            <rect x="6" y="6" width="6" height="6" rx="0.5" fill="#0A0A0A" />
            <rect x="8" y="8" width="2" height="2" fill="var(--accent)" />
            <rect x="18" y="4" width="10" height="10" rx="1.5" fill="var(--accent)" />
            <rect x="20" y="6" width="6" height="6" rx="0.5" fill="#0A0A0A" />
            <rect x="22" y="8" width="2" height="2" fill="var(--accent)" />
            <rect x="4" y="18" width="10" height="10" rx="1.5" fill="var(--accent)" />
            <rect x="6" y="20" width="6" height="6" rx="0.5" fill="#0A0A0A" />
            <rect x="8" y="22" width="2" height="2" fill="var(--accent)" />
            <rect x="18" y="18" width="2.5" height="2.5" rx="0.4" fill="var(--accent)" />
            <rect x="21.5" y="18" width="2.5" height="2.5" rx="0.4" fill="var(--accent)" />
            <rect x="25" y="18" width="2.5" height="2.5" rx="0.4" fill="var(--accent)" />
            <rect x="18" y="21.5" width="2.5" height="2.5" rx="0.4" fill="var(--accent)" />
            <rect x="25" y="21.5" width="2.5" height="2.5" rx="0.4" fill="var(--accent)" />
            <rect x="18" y="25" width="2.5" height="2.5" rx="0.4" fill="var(--accent)" />
            <rect x="25" y="25" width="2.5" height="2.5" rx="0.4" fill="var(--accent)" />
          </svg>
          <div>
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.25rem',
                fontWeight: 900,
                lineHeight: 1,
                color: 'var(--text)',
                letterSpacing: '-0.01em',
              }}
            >
              QR Code Generator
            </h1>
            <p
              style={{
                fontSize: '9px',
                color: 'var(--text-dim)',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                marginTop: '1px',
              }}
            >
              by Jeremie Bornais
            </p>
          </div>
        </div>

        <div
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1"
          style={{
            border: '1px solid var(--border)',
            borderRadius: '4px',
            fontSize: '10px',
            color: 'var(--text-dim)',
            letterSpacing: '0.1em',
          }}
        >
          <span
            style={{
              width: '5px',
              height: '5px',
              borderRadius: '50%',
              background: '#22c55e',
              display: 'inline-block',
            }}
          />
          100% IN-BROWSER
        </div>
      </header>

      {/* ── MAIN LAYOUT ── */}
      <main className="max-w-300 mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-6 items-start">
          {/* ══ LEFT: CONTROLS ══ */}
          <div
            className="rounded-lg p-5 order-1"
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
          >
            {/* ── ENCODE ── */}
            <Section title="Encode">
              <div
                className="relative mb-1"
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: '4px',
                  overflow: 'hidden',
                  transition: 'border-color 0.2s',
                }}
                onFocus={(e) =>
                  (e.currentTarget.style.borderColor = 'var(--accent)')
                }
                onBlur={(e) =>
                  (e.currentTarget.style.borderColor = 'var(--border)')
                }
              >
                <textarea
                  rows={3}
                  placeholder="Enter URL or text to encode…"
                  value={settings.data}
                  onChange={(e) => set('data', e.target.value)}
                  style={{
                    width: '100%',
                    background: 'var(--surface-2)',
                    color: 'var(--text)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                    padding: '10px 36px 10px 12px',
                    border: 'none',
                    outline: 'none',
                    resize: 'vertical',
                    minHeight: '72px',
                  }}
                />
                {settings.data && (
                  <button
                    onClick={() => set('data', '')}
                    title="Clear"
                    style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      width: '20px',
                      height: '20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'var(--border)',
                      border: 'none',
                      borderRadius: '3px',
                      cursor: 'pointer',
                      color: 'var(--text-muted)',
                      flexShrink: 0,
                      transition: 'background 0.15s, color 0.15s',
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.background = 'var(--accent)';
                      (e.currentTarget as HTMLButtonElement).style.color = '#fff';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.background = 'var(--border)';
                      (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)';
                    }}
                  >
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                      <line x1="1" y1="1" x2="9" y2="9" />
                      <line x1="9" y1="1" x2="1" y2="9" />
                    </svg>
                  </button>
                )}
              </div>
              <div className="flex justify-between items-center mt-1 mb-3">
                <span style={{ color: 'var(--text-dim)', fontSize: '10px' }}>
                  {charCount === 0 ? 'No content' : `${charCount} character${charCount !== 1 ? 's' : ''}`}
                </span>
                {charCount > 500 && (
                  <span style={{ color: '#f59e0b', fontSize: '10px', letterSpacing: '0.05em' }}>
                    ⚠ Long content reduces scan reliability
                  </span>
                )}
              </div>

              <div className="mb-1">
                <span style={{ color: 'var(--text-muted)', fontSize: '11px', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>
                  Error Correction
                </span>
                <div className="flex gap-1.5">
                  {ERROR_LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => set('errorLevel', lvl)}
                      title={{
                        L: 'Low - 7% recovery',
                        M: 'Medium - 15% recovery',
                        Q: 'Quartile - 25% recovery',
                        H: 'High - 30% recovery (best for logos)',
                      }[lvl]}
                      style={{
                        flex: 1,
                        padding: '5px 0',
                        border: `1px solid ${settings.errorLevel === lvl ? 'var(--accent)' : 'var(--border)'}`,
                        borderRadius: '3px',
                        background: settings.errorLevel === lvl ? 'var(--accent-dim)' : 'transparent',
                        color: settings.errorLevel === lvl ? 'var(--accent)' : 'var(--text-muted)',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '11px',
                        fontWeight: settings.errorLevel === lvl ? 700 : 400,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </Section>

            {/* ── STYLE ── */}
            <Section title="Style">
              <div className="mb-3">
                <span style={{ color: 'var(--text-dim)', fontSize: '10px', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>
                  Data Modules
                </span>
                <PillGroup options={DOT_TYPES} value={settings.dotType} onChange={(v) => set('dotType', v)} />
              </div>
              <div className="mb-3">
                <span style={{ color: 'var(--text-dim)', fontSize: '10px', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>
                  Corner Squares
                </span>
                <PillGroup options={CORNER_TYPES} value={settings.cornerSquareType} onChange={(v) => set('cornerSquareType', v)} />
              </div>
              <div>
                <span style={{ color: 'var(--text-dim)', fontSize: '10px', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>
                  Corner Dots
                </span>
                <PillGroup options={CORNER_DOT_TYPES} value={settings.cornerDotType} onChange={(v) => set('cornerDotType', v)} />
              </div>
            </Section>

            {/* ── COLORS ── */}
            <Section title="Colors">
              <ColorRow
                label="Foreground / Dots"
                value={settings.dotColor}
                onChange={(v) => set('dotColor', v)}
              />

              <Toggle
                label="Gradient fill"
                checked={settings.gradientEnabled}
                onChange={(v) => set('gradientEnabled', v)}
              />

              {settings.gradientEnabled && (
                <div
                  className="pl-3 mb-3 animate-fade-in"
                  style={{ borderLeft: '2px solid var(--border)' }}
                >
                  <ColorRow
                    label="Gradient end color"
                    value={settings.gradientColor2}
                    onChange={(v) => set('gradientColor2', v)}
                  />
                  <div className="mb-2">
                    <span style={{ color: 'var(--text-muted)', fontSize: '11px', letterSpacing: '0.05em', display: 'block', marginBottom: '5px' }}>
                      Type
                    </span>
                    <PillGroup
                      options={[
                        { value: 'linear', label: 'Linear' },
                        { value: 'radial', label: 'Radial' },
                      ]}
                      value={settings.gradientType}
                      onChange={(v) => set('gradientType', v)}
                    />
                  </div>
                  {settings.gradientType === 'linear' && (
                    <Slider
                      label="Rotation"
                      value={settings.gradientRotation}
                      min={0}
                      max={360}
                      unit="°"
                      onChange={(v) => set('gradientRotation', v)}
                    />
                  )}
                </div>
              )}

              <div className="my-3" style={{ borderTop: '1px solid var(--border)' }} />

              <Toggle
                label="Transparent background"
                checked={settings.transparentBg}
                onChange={(v) => set('transparentBg', v)}
              />
              {!settings.transparentBg && (
                <ColorRow
                  label="Background"
                  value={settings.bgColor}
                  onChange={(v) => set('bgColor', v)}
                />
              )}

              <div className="my-3" style={{ borderTop: '1px solid var(--border)' }} />

              <Toggle
                label="Custom eye color"
                checked={settings.useCustomEyeColor}
                onChange={(v) => set('useCustomEyeColor', v)}
              />
              {settings.useCustomEyeColor && (
                <ColorRow
                  label="Eye / Corner color"
                  value={settings.eyeColor}
                  onChange={(v) => set('eyeColor', v)}
                />
              )}
            </Section>

            {/* ── SIZE ── */}
            <Section title="Size">
              <Slider
                label="Canvas size"
                value={settings.size}
                min={200}
                max={800}
                step={50}
                unit="px"
                onChange={(v) => set('size', v)}
              />
              <Slider
                label="Quiet zone margin"
                value={settings.margin}
                min={0}
                max={60}
                unit="px"
                onChange={(v) => set('margin', v)}
              />
            </Section>

            {/* ── LOGO ── */}
            <Section title="Logo">
              {settings.logoDataUrl ? (
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={settings.logoDataUrl}
                    alt="logo preview"
                    style={{
                      width: '40px',
                      height: '40px',
                      objectFit: 'contain',
                      borderRadius: '4px',
                      border: '1px solid var(--border)',
                      background: '#fff',
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <p
                      style={{
                        color: 'var(--text)',
                        fontSize: '11px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {logoFileName}
                    </p>
                    <button
                      onClick={removeLogo}
                      style={{
                        color: 'var(--accent)',
                        fontSize: '10px',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        letterSpacing: '0.05em',
                      }}
                    >
                      Remove logo
                    </button>
                  </div>
                </div>
              ) : (
                <label
                  className="flex flex-col items-center justify-center gap-2 mb-3 cursor-pointer"
                  style={{
                    border: '1px dashed var(--border)',
                    borderRadius: '4px',
                    padding: '20px',
                    transition: 'border-color 0.2s',
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.borderColor = 'var(--border-hover)')
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.borderColor = 'var(--border)')
                  }
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="1.5">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                  <span style={{ color: 'var(--text-dim)', fontSize: '11px', letterSpacing: '0.05em' }}>
                    Upload image (PNG, SVG, JPG)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleLogo}
                  />
                </label>
              )}

              {settings.logoDataUrl && (
                <>
                  <Slider
                    label="Logo size"
                    value={Math.round(settings.logoSize * 100)}
                    min={10}
                    max={50}
                    unit="%"
                    onChange={(v) => set('logoSize', v / 100)}
                  />
                  <Slider
                    label="Logo margin"
                    value={settings.logoMargin}
                    min={0}
                    max={20}
                    unit="px"
                    onChange={(v) => set('logoMargin', v)}
                  />
                </>
              )}

              <p style={{ color: 'var(--text-dim)', fontSize: '10px', lineHeight: 1.5 }}>
                Tip: Use <span style={{ color: 'var(--accent)' }}>H</span> error correction when embedding logos.
              </p>
            </Section>
          </div>

          {/* ══ RIGHT: PREVIEW + EXPORT ══ */}
          <div className="flex flex-col gap-5 order-2 lg:sticky lg:top-24">
            {/* ── QR PREVIEW ── */}
            <div
              className="rounded-lg overflow-hidden"
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
              }}
            >
              {/* Preview header */}
              <div
                className="flex items-center justify-between px-5 py-3"
                style={{ borderBottom: '1px solid var(--border)' }}
              >
                <span
                  style={{
                    fontSize: '10px',
                    letterSpacing: '0.2em',
                    textTransform: 'uppercase',
                    color: 'var(--text-dim)',
                  }}
                >
                  Live Preview
                </span>
                <span
                  style={{
                    fontSize: '10px',
                    color: 'var(--text-dim)',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  {settings.size} × {settings.size}px
                </span>
              </div>

              {/* Canvas area */}
              <div
                className="flex items-center justify-center p-4 sm:p-8"
                style={{
                  background: 'repeating-conic-gradient(var(--surface-2) 0% 25%, transparent 0% 50%) 0 0 / 16px 16px',
                  minHeight: '260px',
                }}
              >
                <div
                  ref={qrContainerRef}
                  className="qr-canvas-wrap"
                  style={{
                    display: 'block',
                    width: '100%',
                    maxWidth: `${settings.size}px`,
                    borderRadius: '6px',
                    overflow: 'hidden',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05)',
                  }}
                />
              </div>
            </div>

            {/* ── EXPORT PANEL ── */}
            <div
              className="rounded-lg p-5"
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
              }}
            >
              <div
                className="flex items-center gap-3 mb-4"
                style={{ color: 'var(--text-muted)' }}
              >
                <span
                  className="text-[10px] font-bold tracking-[0.2em] uppercase"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  Export
                </span>
                <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
              </div>

              {/* Format grid */}
              <div className="grid grid-cols-5 gap-1.5 mb-4">
                {FORMAT_OPTIONS.map((f) => {
                  const active = exportSettings.format === f.value;
                  return (
                    <button
                      key={f.value}
                      onClick={() =>
                        setExportSettings((prev) => ({ ...prev, format: f.value }))
                      }
                      style={{
                        padding: '8px 0',
                        border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                        borderRadius: '4px',
                        background: active ? 'var(--accent-dim)' : 'var(--surface-2)',
                        color: active ? 'var(--accent)' : 'var(--text-muted)',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '11px',
                        fontWeight: active ? 700 : 400,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        letterSpacing: '0.05em',
                      }}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>

              {/* Resolution */}
              <div className="mb-3">
                <span
                  style={{
                    color: 'var(--text-muted)',
                    fontSize: '11px',
                    letterSpacing: '0.05em',
                    display: 'block',
                    marginBottom: '6px',
                  }}
                >
                  Resolution
                </span>
                <div className="flex gap-1.5">
                  {SCALE_OPTIONS.map((s) => {
                    const active = exportSettings.scale === s.value;
                    return (
                      <button
                        key={s.value}
                        onClick={() =>
                          setExportSettings((prev) => ({ ...prev, scale: s.value }))
                        }
                        style={{
                          flex: 1,
                          padding: '6px 0',
                          border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                          borderRadius: '3px',
                          background: active ? 'var(--accent-dim)' : 'transparent',
                          color: active ? 'var(--accent)' : 'var(--text-muted)',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '11px',
                          fontWeight: active ? 700 : 400,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        {s.label}
                        <span
                          style={{
                            display: 'block',
                            fontSize: '9px',
                            color: active ? 'var(--accent)' : 'var(--text-dim)',
                            opacity: 0.8,
                          }}
                        >
                          {settings.size * s.value}px
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quality (JPEG / WebP only) */}
              {(exportSettings.format === 'jpeg' ||
                exportSettings.format === 'webp') && (
                <Slider
                  label="Quality"
                  value={Math.round(exportSettings.quality * 100)}
                  min={10}
                  max={100}
                  unit="%"
                  onChange={(v) =>
                    setExportSettings((prev) => ({ ...prev, quality: v / 100 }))
                  }
                />
              )}

              {/* Download button */}
              <button
                onClick={handleExport}
                disabled={isExporting || !settings.data.trim()}
                style={{
                  width: '100%',
                  marginTop: '4px',
                  padding: '14px',
                  borderRadius: '5px',
                  border: 'none',
                  background: exportDone
                    ? '#16a34a'
                    : !settings.data.trim()
                    ? 'var(--border)'
                    : 'var(--accent)',
                  color: !settings.data.trim() ? 'var(--text-dim)' : '#fff',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '13px',
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  cursor:
                    isExporting || !settings.data.trim() ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                }}
              >
                {isExporting ? (
                  <>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      style={{ animation: 'spin 0.8s linear infinite' }}
                    >
                      <path d="M21 12a9 9 0 11-6.219-8.56" />
                    </svg>
                    Exporting…
                  </>
                ) : exportDone ? (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Downloaded!
                  </>
                ) : (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    Download .{exportSettings.format === 'jpeg' ? 'jpg' : exportSettings.format}
                  </>
                )}
              </button>

              {/* Export info */}
              <p
                className="text-center mt-3"
                style={{ color: 'var(--text-dim)', fontSize: '10px', letterSpacing: '0.05em' }}
              >
                {settings.size * exportSettings.scale} × {settings.size * exportSettings.scale}px
                {(exportSettings.format === 'jpeg' || exportSettings.format === 'webp')
                  ? ` · ${Math.round(exportSettings.quality * 100)}% quality`
                  : ''}{' '}
                · {exportSettings.format.toUpperCase()}
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer
        className="text-center py-8 px-4"
        style={{
          borderTop: '1px solid var(--border)',
          color: 'var(--text-dim)',
          fontSize: '11px',
          letterSpacing: '0.05em',
        }}
      >
        <p>
          QR Code Generator - 100% in-browser. No data leaves your device.
        </p>
        <p style={{ marginTop: '6px' }}>
          <a
            href="https://github.com/jere-mie/qr-generator"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: 'var(--text-dim)',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              verticalAlign: 'middle',
              transition: 'color 0.15s',
            }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = 'var(--text)')}
            onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-dim)')}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style={{ verticalAlign: 'middle' }}>
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
            </svg>
            GitHub
          </a>
          <span style={{ margin: '0 8px', opacity: 0.4 }}>·</span>
          <a
            href="https://jeremie.bornais.ca"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: 'var(--text-dim)',
              textDecoration: 'none',
              verticalAlign: 'middle',
              transition: 'color 0.15s',
            }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = 'var(--text)')}
            onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-dim)')}
          >
            Made by Jeremie Bornais
          </a>
          <span style={{ margin: '0 8px', opacity: 0.4 }}>·</span>
          MIT License
        </p>
      </footer>
    </div>
  );
}
