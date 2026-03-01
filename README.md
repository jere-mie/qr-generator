# QR Code Generator

A custom QR code generator built with React, TypeScript, Vite, and Tailwind CSS. Create, style, and export QR codes entirely in your browser - no backend, no data leaves your device.

## Features

- **Encode** any URL or text
- **Style** - 6 dot types (Square, Rounded, Puffy, Dots, Classy, Classy+), 3 corner square types, 2 corner dot types
- **Colors** - solid foreground, linear/radial gradients, transparent or custom background, custom eye/corner color
- **Logo embedding** - upload any image (PNG, SVG, JPG) with adjustable size and margin
- **Error correction** - L / M / Q / H levels
- **Export** - PNG, SVG, JPEG, WebP, GIF at 1×, 2×, or 4× resolution with quality control for lossy formats

## Tech Stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [qr-code-styling](https://github.com/kozakdenys/qr-code-styling) - QR generation and styling
- [gifenc](https://github.com/mattdesl/gifenc) - browser-side GIF encoding

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Output is in `dist/`.
