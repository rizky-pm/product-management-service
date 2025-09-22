import { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import { Sequelize } from 'sequelize';

export default fp(async (fastify: FastifyInstance) => {
  const sequelize = new Sequelize({
    dialect: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || 'qwerty666',
    database: process.env.DB_NAME || 'product-management',
    logging: false,
  });

  try {
    await sequelize.authenticate();
    fastify.log.info('Database connected!');
  } catch (err) {
    fastify.log.error(err as Error, 'Unable to connect to database');
  }

  fastify.decorate('sequelize', sequelize);
});

declare module 'fastify' {
  interface FastifyInstance {
    sequelize: Sequelize;
  }
}
