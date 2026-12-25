# OG Sports: 3D shop demo

A demo shop by North for a sportswear store in Aleppo. A split gate leads into a dark studio modelled and lit in Blender. Shoes stand on lit shelves around the neon sign, and shirts hang on racks. Buyers turn a product in 3D, choose size and colour, print a name and number, and send the order by WhatsApp. If 3D cannot run, the same shop works as a plain list.

The men's shoes, winter wear and socks use the shop's own photos. Their names are placeholders and their prices are not set. Shirts and women's shoes are samples.

## Run it

It is a static site with no build step. Serve the folder over HTTP and open `index.html`:

    python3 -m http.server 8000

## Where things are

Everything except the page itself is in the release folder `r9/`. Files in it are kept on the visitor's device, so **rename the folder for each release** (and update it in `index.html` and `sw.js`).

| File | What it does |
|---|---|
| `products.js` | Products, prices, sizes, colours, print price and the shop's WhatsApp number. Edit this first. `price: null` shows "price by WhatsApp". |
| `p*.webp`, `q*.webp` | The shop's own product photos (`p` cut out for the wall, `q` as taken) |
| `w*.webp` | Sample women's shoes |
| `shop.js` | Product panel, printing, cart, order message and list |
| `paint.js` | Draws sample shirts, names and numbers |
| `stage.js` | Camera, shelves, racks, sign, the product in hand, and streaming |
| `shaders.js` | Materials, floor reflection, lens blur, outline, clouds |
| `low.js`, `d0.js` | The first view: small textures and the wall |
| `d1.js`, `d2.js`, `d3.js` | Women's shoe, racks and shirts, rest of the room, fetched in the background |
| `*-s.webp`, `*-n.webp`, `*-c.jpg` | Full-size light and colour maps, swapped in while nothing moves |

`sw.js` keeps the release on the device after the first visit.

`SHOP.whatsapp` in `products.js` is empty, so WhatsApp asks the buyer to pick a contact. Put the shop's number there in international form, digits only.

## Third-party

- Shoe model: [Materials Variants Shoe](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/MaterialsVariantsShoe), (c) Shopify, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changed: simplified, reshaped, recoloured, and the original marks removed.
- three.js (MIT licence)
- Alexandria typeface (SIL Open Font License)
