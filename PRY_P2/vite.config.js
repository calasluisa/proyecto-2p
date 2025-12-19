import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: true,
    allowedHosts: [
      'committed-edgar-eve-wit.trycloudflare.com'
    ]
  }
});
