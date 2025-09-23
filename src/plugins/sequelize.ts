import { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import { Sequelize } from 'sequelize';

export default fp(async (fastify: FastifyInstance) => {
  const sequelize = new Sequelize({
    dialect: 'mysql',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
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
