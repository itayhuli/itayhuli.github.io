/* Generates one short video clip with Runway and saves it in out/.
   Runs only on your own computer: the website never calls Runway.

   npm run clip -- "prompt"                       shows the cost, spends nothing
   npm run clip -- "prompt" --yes                 generates (uses credits)
   npm run clip -- "prompt" --image a.jpg --yes   animates a picture
   Options: --seconds 2-10 (default 5), --wide (1280x720 instead of vertical) */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import RunwayML, { TaskFailedError, TaskTimedOutError } from '@runwayml/sdk';

const CREDITS_PER_SECOND = 12; // gen4.5, 1 credit = $0.01: docs.dev.runwayml.com/guides/pricing
const TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const here = name => fileURLToPath(new URL(name, import.meta.url));
const stop = message => { console.error(message); process.exit(1); };

let args;
try {
  args = parseArgs({
    allowPositionals: true,
    options: {
      image: { type: 'string' },
      seconds: { type: 'string', default: '5' },
      wide: { type: 'boolean', default: false },
      yes: { type: 'boolean', default: false },
    },
  });
} catch (error) { stop(error.message); }

const { values, positionals } = args;
const promptText = positionals.join(' ').trim();
const duration = Number(values.seconds);
if (!promptText || promptText.length > 1000) stop('Write a prompt of 1 to 1000 characters.');
if (!Number.isInteger(duration) || duration < 2 || duration > 10) stop('--seconds must be a whole number from 2 to 10.');

const request = { model: 'gen4.5', promptText, duration, ratio: values.wide ? '1280:720' : '720:1280' };
if (values.image) {
  const type = TYPES[extname(values.image).toLowerCase()];
  if (!type) stop('--image must be a jpg, png or webp file.');
  if (!existsSync(values.image)) stop(`Image not found: ${values.image}`);
  request.promptImage = `data:${type};base64,${(await readFile(values.image)).toString('base64')}`;
}

const credits = duration * CREDITS_PER_SECOND;
console.log(`${duration}s ${request.ratio} clip: ${credits} credits ($${(credits / 100).toFixed(2)})`);
if (!values.yes) {
  console.log('Nothing was generated. Add --yes to generate.');
  process.exit(0);
}

if (existsSync(here('.env'))) process.loadEnvFile(here('.env'));
if (!process.env.RUNWAYML_API_SECRET) stop('RUNWAYML_API_SECRET is missing. Copy .env.example to .env and add your key.');

const client = new RunwayML();
let id;
try {
  const task = request.promptImage ? client.imageToVideo.create(request) : client.textToVideo.create(request);
  id = (await task).id;
  console.log(`Task ${id} started, waiting for the clip...`);
  const { output } = await task.waitForTaskOutput();
  // Output links expire, so save the file right away.
  const response = await fetch(output[0]);
  if (!response.ok) throw new Error(`Download failed (${response.status}): ${output[0]}`);
  await mkdir(here('out'), { recursive: true });
  const file = here(`out/${id}.mp4`);
  await writeFile(file, Buffer.from(await response.arrayBuffer()));
  console.log(`Saved ${file}`);
} catch (error) {
  if (error instanceof TaskFailedError) stop(`Generation failed: ${error.taskDetails.failure ?? 'unknown reason'} (task ${id})`);
  if (error instanceof TaskTimedOutError) stop(`Still running after 10 minutes. Don't resubmit yet: check task ${id} in the developer portal.`);
  stop(`${error.message}${id ? ` (task ${id})` : ''}`);
}
