import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { diagram, walkthroughs } from '../src/lib/walkthroughs.mjs';

// Each concept gets a reading pause. A packet in flight also gets motion frames.
const output = new URL('../public/walkthroughs/', import.meta.url);
await mkdir(output, {recursive: true});
for (const [name, scene] of Object.entries(walkthroughs)) {
  const frames = [];
  const delay = [];
  for (let i=0; i<scene.steps.length; i++) {
    const count = scene.paths?.[i] ? 21 : 1;
    for (let j=0; j<count; j++) {
      frames.push(Buffer.from(diagram(scene, i, count===1 ? .5 : j/(count-1), true)));
      delay.push(count===1 ? 4500 : j===0 ? 500 : j===count-1 ? 1150 : 150);
    }
  }
  const gif = await sharp(frames, {join:{animated:true}})
    .gif({delay, loop:0, colours:128, dither:0, effort:4, keepDuplicateFrames:true})
    .toBuffer();
  const result = await sharp(gif, { animated: true }).metadata();
  if (result.pages !== frames.length || result.delay?.some((d,i)=> d !== delay[i])) {
    throw new Error('Unexpected animation timing in '+name);
  }
  await writeFile(new URL(name+'.gif',output), gif);
  console.log(name, result.pages, 'frames');
}
