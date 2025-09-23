import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { Product } from '../models/product.model';
import { Op } from 'sequelize';

export default async function productRoutes(fastify: FastifyInstance) {
  // Get all products
  fastify.get(
    '/products',
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const products = await Product.findAll();

        return reply.code(200).send({
          success: true,
          message: 'List of products',
          data: products,
        });
      } catch (err) {
        fastify.log.error(err as Error, 'Failed to fetch products');
        return reply.code(500).send({
          success: false,
          message: 'Internal Server Error',
        });
      }
    }
  );

  // Add new product
  fastify.post(
    '/add-new-product',
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const body = request.body as {
          name: string;
          price: number;
          stock: number;
          is_sell?: boolean;
        };

        if (!body.name || !body.price || !body.stock) {
          return reply.code(400).send({
            success: false,
            message: 'Name, price, and stock are required',
          });
        }

        const product = await Product.create({
          name: body.name,
          price: body.price,
          stock: body.stock,
          is_sell: body.is_sell ?? true,
        });

        return reply.code(201).send({
          success: true,
          message: 'Product created successfully',
          data: product,
        });
      } catch (err) {
        fastify.log.error(err as Error, 'Failed to add product');
        return reply.code(500).send({
          success: false,
          message: 'Internal Server Error',
        });
      }
    }
  );

  // Edit product
  fastify.patch(
    '/edit-product/:id',
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const { id } = request.params as { id: string };
        const body = request.body as {
          name?: string;
          price?: number;
          stock?: number;
          is_sell?: boolean;
        };

        const product = await Product.findByPk(id);

        if (!product) {
          return reply.code(404).send({
            success: false,
            message: 'Product not found',
          });
        }

        await product.update(body);

        return reply.code(200).send({
          success: true,
          message: 'Product updated successfully',
          data: product,
        });
      } catch (err) {
        fastify.log.error(err as Error, 'Failed to update product');
        return reply.code(500).send({
          success: false,
          message: 'Internal Server Error',
        });
      }
    }
  );

  // Delete product
  fastify.delete(
    '/delete-product/:id',
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const { id } = request.params as { id: string };

        const product = await Product.findByPk(id);

        if (!product) {
          return reply.code(404).send({
            success: false,
            message: 'Product not found',
          });
        }

        await product.destroy();

        return reply.code(200).send({
          success: true,
          message: 'Product deleted successfully',
        });
      } catch (err) {
        fastify.log.error(err as Error, 'Failed to delete product');
        return reply.code(500).send({
          success: false,
          message: 'Internal Server Error',
        });
      }
    }
  );

  // Search product by name
  fastify.get(
    '/products/search',
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const { name } = request.query as {
          name: string;
        };

        if (!name) {
          return reply.code(400).send({
            success: false,
            message: "Query parameter 'name' is required",
          });
        }

        const products = await Product.findAll({
          where: {
            name: {
              [Op.like]: `%${name}%`,
            },
          },
        });

        return reply.code(200).send({
          success: true,
          message: 'List of products',
          data: products,
        });
      } catch (err) {
        fastify.log.error(err as Error, 'Failed to search product');
        return reply.code(500).send({
          success: false,
          message: 'Internal Server Error',
        });
      }
    }
  );
}
