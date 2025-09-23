import Fastify from 'fastify';
import 'dotenv/config';
import sequelizePlugin from './plugins/sequelize';
import { initProductModel } from './models/product.model';
import productRoutes from './routes/products.routes';

const fastify = Fastify({ logger: true });

fastify.register(sequelizePlugin);
fastify.register(productRoutes);

const start = async () => {
  try {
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
