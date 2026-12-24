# OG Sports: 3D showroom demo

A demo site by North for a sportswear shop in Aleppo. A split gate leads through clouds into a clothing studio modelled and lit in Blender. Scrolling moves the camera from rack to rack, and any shirt can be taken off the rail, turned, and dressed in a real product photo.

Products and prices are samples.

## Run it

It is a static site with no build step. Serve the folder over HTTP and open `index.html`:

    python3 -m http.server 8000

## Where things are

| File | What it does |
|---|---|
| `products.js` | Sections, racks, names and prices. Edit this first. |
| `g1.webp` to `g21.webp` | The print on each shirt: front on the left half, back on the right |
| `app.js` | Camera, racks, neon sign, loading and controls |
| `shaders.js` | Materials, floor reflection, lens blur, clouds |
| `cloth.js` | Live cloth simulation |
| `fit.js` | Fits a flat product photo onto the shirt |
| `world.js`, `world-data.js`, `*-s.webp`, `*-n.webp` | Studio geometry and the light baked in Blender |

## Third-party

three.js (MIT licence) and the Alexandria typeface (SIL Open Font License).
