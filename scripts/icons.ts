// Regenerates the favicons and social preview image in public/ from the pixel
// art in src/lib. Run with `npm run icons` after changing the mushroom sprite
// or the scene.

import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { PixelCanvas, renderSprite } from '../src/lib/pixels.ts';
import { sceneSvg } from '../src/lib/scene.ts';
import { SPRITES } from '../src/lib/sprites.ts';

const out = (name: string) => new URL(`../public/${name}`, import.meta.url);
const mushroom = renderSprite(SPRITES.mushroom);

await writeFile(out('favicon.svg'), mushroom.toSvg());

// .ico files may hold a PNG payload directly, which every current browser accepts.
const png32 = await sharp(Buffer.from(mushroom.toSvg('width="32" height="32"')))
	.png()
	.toBuffer();
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(1, 4); // image count
header.writeUInt8(32, 6); // width
header.writeUInt8(32, 7); // height
header.writeUInt8(0, 8); // palette size
header.writeUInt8(0, 9); // reserved
header.writeUInt16LE(1, 10); // color planes
header.writeUInt16LE(32, 12); // bits per pixel
header.writeUInt32LE(png32.length, 14); // image size
header.writeUInt32LE(22, 18); // image offset
await writeFile(out('favicon.ico'), Buffer.concat([header, png32]));

// Apple touch icon: the mushroom on parchment, with breathing room.
const touch = new PixelCanvas(20, 20);
touch.rect(0, 0, 20, 20, '#ecdcb5');
touch.sprite(SPRITES.mushroom, 2, 2);
await sharp(Buffer.from(touch.toSvg('width="180" height="180"')))
	.png()
	.toFile(out('apple-touch-icon.png').pathname);

// Social preview: the night scene at 8x, cropped to 1200x630.
await sharp(Buffer.from(sceneSvg('night', 'width="1600" height="640"')))
	.extract({ left: 200, top: 5, width: 1200, height: 630 })
	.png()
	.toFile(out('og.png').pathname);

console.log('Wrote favicon.svg, favicon.ico, apple-touch-icon.png, og.png');
