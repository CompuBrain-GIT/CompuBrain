/**
 * Card accent palette — one colour per card, shown as the top-edge highlight when a card opens
 * (hover / focus). Used by every non-product card; product cards use their own brand colour
 * (src/config/product-brands.ts).
 *
 * Assignment is random-looking but deterministic: a card's colour comes from a hash of its key
 * (its link or name), so the same card always gets the same colour across refreshes, on the server
 * render and in the browser, and different cards spread across the palette. Edit the list freely;
 * colours re-distribute automatically.
 */
export const cardAccentPalette = [
  '#ff2800', '#fff200', '#006039', '#A37E2C', '#FFC500', '#F37021',
  '#AB8E66', '#2A4536', '#000000', '#bd9302', '#0a6a56', '#a82b11',
  '#cca3c2', '#84bc01', '#bca46a', '#1113bb', '#402306', '#C29049',
  '#464C47', '#A43131', '#DB1C30', '#E31937', '#008ac9', '#00498F',
  '#1D3128', '#C50124', '#003151', '#f11a00', '#f4d0c4', '#c7a96b',
  '#AE884A', '#143f2c', '#d0b672', '#05162e', '#82847f', '#4B77A9',
  '#c6ad7e', '#8E744B', '#B31414', '#444444', '#e0b5a6', '#aaaaaa',
  '#bbbbbb', '#cccccc', '#dddddd', '#024c8b', '#B09145', '#231f20',
  '#060b42', '#a61b2e', '#1d1d1b', '#453630', '#9B7E4B', '#ea0117',
  '#16486d', '#4c142d', '#ECDC94', '#1c1c1b', '#00675d', '#7e1615',
  '#A2AAAD', '#000001', '#000002', '#ff80c1', '#bc3e1b', '#ac1b2e',
  '#c9a952', '#292b64', '#c5a160', '#a77042', '#413636', '#c89b37',
  '#0d2f0f', '#005aa1', '#c3c3c3', '#F7DE9F', '#F9CE5C', '#D8A016',
  '#9F6B08', '#040404', '#282928', '#b98e48', '#302648', '#fbc11f',
  '#0063BA', '#C41230', '#000735', '#AE0028', '#00235D', '#004526',
  '#db0026', '#ffffff', '#040E4E', '#CC071E', '#08154a', '#d51635',
  '#cc1133', '#005336', '#08233D', '#C8252C', '#ed1e27', '#EA302B',
  '#7D0049', '#f50537', '#E21A22', '#002C5F', '#FDDE95', '#411A64',
  '#F8121A', '#00704A', '#002a5f', '#555555', '#9BB5CE', '#5C5B57',
  '#F9E5C9', '#F5F5F0', '#505F4E', '#A50011', '#F9F3EE', '#171E27',
  '#215E7C', '#FAE0D8', '#364935', '#4C4A46', '#F1F2ED', '#FEEDD8',
  '#2E4755', '#043458', '#E1F8DC', '#201D24', '#FBF7F4', '#E23636',
  '#B8AFE6', '#4E5851', '#EBEBE3', '#535150', '#FAD7BD', '#D1CDDA',
  '#FFE681', '#AEE1CD', '#1F2020', '#F9F6EF', '#BA0C2E', '#0ABAB5',
  '#f9b949', '#075daa', '#109dd9', '#e8e8ea', '#0B3D91', '#FC3D21',
  '#001E36', '#31A8FF', '#FF0000', '#ffbe98', '#BB2649', '#5F4B8B',
  '#939597', '#F5DF4D', '#0F4C81', '#FF6F61', '#88B04B', '#91A8D0',
  '#F7CAC9', '#964F4C', '#B163A3', '#00A859', '#FF6F4A', '#D94F70',
  '#45B5AA', '#D71A21', '#915715', '#0468CD', '#006633', '#525148',
  '#0E3293', '#9EA2C6', '#57669E', '#1E376D', '#F2C413', '#8C1515',
  '#4D4F53', '#2E2D29', '#A41034', '#ED2939', '#FED100', '#B20D35',
  '#FF6C0C', '#002147', '#660033', '#00645A', '#E70013', '#1D4886',
  '#FCB130', '#E60005', '#47143D', '#B99750', '#CC0200', '#FE9901',
  '#FF0100', '#E0A629', '#2A3570', '#a39468', '#138146', '#2BB672',
  '#FF6600', '#EC008C', '#ED181C', '#f72f4f', '#dd0031', '#de5b9e',
  '#005ea6', '#ff5a5f', '#fed800', '#e41937',
] as const;

/** FNV-1a: a small, stable string hash (same result on server and client). */
function hash(key: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** The card's single accent colour, chosen from the palette by its key. */
export const cardAccent = (key: string) => cardAccentPalette[hash(key) % cardAccentPalette.length];

/** Black or white — whichever reads better (higher WCAG contrast) on the given accent colour. */
export function accentInk(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const lin = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return (L + 0.05) / 0.05 >= 1.05 / (L + 0.05) ? '#000' : '#fff';
}
