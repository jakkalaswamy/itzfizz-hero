## Technical Highlights

- ScrollTrigger `scrub` links animation progress to scroll position
- `self.progress` (0–1) drives transformation calculations
- `gsap.utils.interpolate()` used for smooth value transitions
- `Math.sin()` creates natural bell-curve scaling
- Transform + opacity only (GPU-accelerated rendering)