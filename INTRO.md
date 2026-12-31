# Road intro

The existing Next.js portfolio mounts PortfolioIntro once inside SmoothScrollProvider. The eight-second GSAP timeline starts after the image textures load. Three.js runs only while the overlay is mounted. No second app or scroll trigger is needed. Use Replay Intro on the hero or Escape to skip. Reduced motion and unavailable WebGL bypass the scene.

## Assets

- public/intro/forest.png supplies the forest and ground material.
- public/intro/car.png is a transparent right-facing side profile. Wheel UVs use the original 2172 by 724 canvas and hub positions in roadScene.ts.
- public/intro/driver.png is a 3 by 2 expression atlas adapted from the supplied standing avatar. The rows contain profile, three-quarter, front, then blink, smile and rounded lips. The current character uses jointed Three.js primitives for the sleeve, wrist and fingers.
- For fully articulated facial performance, supply a seated GLB with a skinned body, hoodie, glasses and headphones, head and eye controls, shoulder, elbow, wrist and finger bones, and blink, brow, smile and speech morph targets. Replace the driver group and its pose updates in roadScene.ts. Keep the origin on the window sill and the head approximately 80 scene units tall.
- The six CRTs use individual meshes and local portfolio thumbnails. The rear upper set follows a timed ballistic arc and damped landing. Its shader previews port-poster.webp before a projected aperture reveals the actual mounted hero.
