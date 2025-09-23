import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { Product } from '../models/product.model';
import { FindOptions, InferAttributes, Op } from 'sequelize';

export default async function productRoutes(fastify: FastifyInstance) {
  // Get all products with option to use search by name or sort
  fastify.get(
    '/products',
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const {
          name,
          sort_field,
          sort_order,
          page = 1,
          limit = 10,
        } = request.query as {
          name?: string;
          sort_field?: 'name' | 'price' | 'stock';
          sort_order?: 'asc' | 'desc';
          page?: number;
          limit?: number;
        };

        const options: FindOptions<InferAttributes<Product>> = {};

        if (name) {
          options.where = {
            name: { [Op.like]: `%${name}%` },
          };
        }

        if (sort_field && sort_order) {
          const allowedFields = ['name', 'price', 'stock'];
          if (!allowedFields.includes(sort_field)) {
            return reply.code(400).send({
              success: false,
              message: 'Invalid sort field. Use name, price, or stock.',
            });
          }
          options.order = [[sort_field, sort_order.toUpperCase()]];
        }

        const safeLimit = Math.min(Number(limit) || 10, 100);
        const safePage = Math.max(Number(page) || 1, 1);
        const offset = (safePage - 1) * safeLimit;

        options.limit = safeLimit;
        options.offset = offset;

        const { count, rows } = await Product.findAndCountAll(options);

        return reply.code(200).send({
          success: true,
          message: 'List of products',
          data: rows,
          pagination: {
            total: count,
            page: safePage,
            limit: safeLimit,
            totalPages: Math.ceil(count / safeLimit),
          },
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

  // Get product by id
  fastify.get(
    '/product/:id',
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

        return reply.code(200).send({
          success: true,
          message: `Product with id ${id}`,
          data: product,
        });
      } catch (err) {
        fastify.log.error(err as Error, 'Failed to fetch product');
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
}
