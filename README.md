# OG Sports: 3D shop demo

A demo shop by North for a sportswear store in Aleppo. A split gate leads into a dark studio modelled and lit in Blender. Shoes stand on lit shelves around the neon sign, and shirts hang on racks. Buyers turn a product in 3D, choose size and colour, print a name and number, and send the order by WhatsApp. If 3D cannot run, the same shop works as a plain list.

Products, names and prices are samples.

## Run it

It is a static site with no build step. Serve the folder over HTTP and open `index.html`:

    python3 -m http.server 8000

## Where things are

| File | What it does |
|---|---|
| `products.js` | Products, prices, sizes, colours, print price and the shop's WhatsApp number. Edit this first. |
| `s1.webp` to `s8.webp`, `w1.webp` to `w8.webp` | Shoe pictures for the list and cart (men, women) |
| `shop.js` | Product panel, printing, cart, order message and list |
| `paint.js` | Draws shirts, names and numbers |
| `stage.js` | Camera, shelves, racks, sign and the product in hand |
| `shaders.js` | Materials, floor reflection, lens blur, outline, clouds |
| `world.js`, `world-data.js`, `*-s.webp`, `*-n.webp` | Studio geometry and the light baked in Blender |

`SHOP.whatsapp` in `products.js` is empty, so WhatsApp asks the buyer to pick a contact. Put the shop's number there in international form, digits only.

## Third-party

- Shoe model: [Materials Variants Shoe](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/MaterialsVariantsShoe), (c) Shopify, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changed: simplified, reshaped, recoloured, and the original marks removed.
- three.js (MIT licence)
- Alexandria typeface (SIL Open Font License)
