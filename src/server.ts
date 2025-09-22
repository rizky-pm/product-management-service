import Fastify from 'fastify';

const fastify = Fastify({
  logger: true,
});

fastify.get('/', async () => {
  return { message: 'Hello Fastify + TypeScript!' };
});

const start = async () => {
  try {
    await fastify.listen({ port: 3000 });
    console.log('🚀 Server running on http://localhost:3000 using nodemon');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
