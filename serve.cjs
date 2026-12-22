const port = Number(process.env.PORT || 8080);

import('vite')
  .then(async ({ createServer }) => {
    const server = await createServer({
      server: { host: '0.0.0.0', port, strictPort: true },
    });
    await server.listen();
    server.printUrls();
  })
  .catch((error) => {
    console.error('Could not start PocketPlan:', error);
    process.exitCode = 1;
  });
