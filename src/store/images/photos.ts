// Real photographs from Unsplash (free to use under the Unsplash License), loaded
// directly from images.unsplash.com. The browser needs internet access to show them.
// If one cannot load, ProductImage falls back to a drawn illustration.
export const PHOTO_IDS: Record<string, string[]> = {
  cake: [
    '1564645218026-797631447574', '1608108132933-741a71c144ef', '1605807646983-377bc5a76493',
    '1517427294546-5aa121f68e8a', '1602351447937-745cb720612f', '1711995557021-9b436a33fdc8',
    '1577660618058-fcc489fb2d21', '1768260731727-275f15ed2556', '1519340333755-56e9c1d04579',
  ],
  chocolate: ['1617669490110-0c9585fedc01', '1548741487-18d363dc4469', '1739538032906-aa14a22027a2'],
  pastry: [
    '1669837128592-0cb8b50036be', '1735637705237-86385f719d98', '1760124056928-a9960b1b1dd2',
    '1623066502508-811e49efb2c0', '1673407599243-25adf9492ecf', '1710077717714-976db5604dd7',
  ],
  giftbox: ['1764650909534-ebe7b1206466', '1480717846107-87837abec1e9', '1545844568-98bb15133ec0', '1482175828271-d793f8c731b2'],
};

export function photoUrl(kind: string, seed: number, width = 640): string | null {
  const list = PHOTO_IDS[kind];
  if (!list || list.length === 0) return null;
  return `https://images.unsplash.com/photo-${list[seed % list.length]}?auto=format&fit=crop&w=${width}&q=70`;
}
