import Fastify from 'fastify';
import cors from '@fastify/cors';
import 'dotenv/config';
import sequelizePlugin from './plugins/sequelize';
import { initProductModel } from './models/product.model';
import productRoutes from './routes/products.routes';

const fastify = Fastify({ logger: true });

const start = async () => {
  try {
    await fastify.register(cors, {
      origin: 'http://localhost:5173',
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
      credentials: true,
    });

    fastify.register(sequelizePlugin);
    fastify.register(productRoutes);

    await fastify.ready();
    initProductModel(fastify.sequelize);
    await fastify.sequelize.sync();
    await fastify.listen({ port: Number(process.env.PORT) });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
