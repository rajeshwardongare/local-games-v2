---
name: mobile-browser-compat
description: Use when creating, modifying, or reviewing a game UI to keep it usable across mobile browsers, tablets, landscape screens, and embedded WebViews.
---

# Mobile Browser Compatibility for Games

Treat mobile compatibility as a baseline for every game, not a final visual polish. These games are standalone HTML files opened directly in a browser, so layouts and inputs must work without a build step, network dependency, or desktop-only interaction.

## Viewport and layout

- Include a device-width viewport and leave pinch zoom enabled. For layouts that account for notches, use `viewport-fit=cover` and safe-area insets:

  ```html
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  ```

- Use flexible widths, wrapping, and content-driven heights. Avoid fixed pixel widths and heights for the main game surface. Keep content inside the available safe area.
- Provide a `100vh` fallback before using `100dvh` for dynamic mobile browser chrome. On short screens and in landscape, let page content scroll vertically.
- Menus and result overlays must not assume their content fits the game container. Give the container a useful minimum height, make long overlays vertically scrollable, and align overflowing content from the top so headings and controls do not get clipped.
- Respect safe areas for fixed controls using `env(safe-area-inset-*)`, with ordinary padding as a fallback.
- Check that narrow layouts do not create horizontal page overflow. Long labels and answer choices should wrap or fit without shrinking touch targets.

## Touch and input

- Do not set `touch-action:none` on the whole page: it blocks the native vertical scrolling needed on phones. Use normal browser panning (`pan-y`) for page-based games. Reserve `touch-action:none` for a canvas or surface that intentionally owns a gesture and implements an equivalent touch interaction.
- Make every gameplay action available by tapping, with touch targets at least 44 CSS pixels high. Do not rely on hover, keyboard, or gamepad input.
- For CSS-scaled canvases, convert pointer positions using `getBoundingClientRect()` and the intrinsic-to-client size ratio. Track drag release and cancellation at the window level (`pointerup` and `pointercancel`), and express drag thresholds in client pixels.
- Keep buttons and links usable when the page is scrollable; avoid broad touch or pointer handlers that swallow their clicks.

## Browser APIs and resilience

- Feature-detect optional APIs such as speech synthesis, audio, and storage. A missing optional API must not prevent the game from starting or answering questions.
- Do not assume audio or speech can autoplay. Provide a visible user-triggered control when playback may be blocked.
- Avoid browser-specific layout assumptions. Prefer standard HTML controls and CSS fallbacks; unsupported enhancement properties should not make core content inaccessible.

## Verification

Test representative viewport sizes in a real browser or browser automation when available:

- 320×568 and 360×640 portrait (small phones)
- 390×844 portrait (larger phones)
- 568×320 landscape (short viewport)
- 768×1024 tablet

At each relevant size, check the initial menu, active gameplay, and results screen. Confirm that:

- The title and primary controls are visible or reachable by scrolling.
- The game has no unintended horizontal overflow.
- Menus/results and active gameplay can scroll vertically on short screens.
- Answer buttons and other actions remain tappable and do not overlap fixed controls.
- Touch interaction works without hover, and the browser console has no new errors.

Run `node tools/audit.js` for the repository's static syntax and launcher-link audit. Browser viewport emulation is useful evidence, but do not claim universal device compatibility from emulation alone; call out when physical-device testing was not performed.
