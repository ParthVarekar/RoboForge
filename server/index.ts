import { createStudioServer } from './studioServer';

const port = Number(process.env.PORT ?? '8060');
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be an integer from 1 to 65535.');

createStudioServer(process.cwd()).listen(port, '127.0.0.1', () => {
  console.log(`RoboForge Studio at http://127.0.0.1:${port}`);
});
