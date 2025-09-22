import { FastifyInstance } from 'fastify';
import { Product } from '../models/product.model';

export default async function productRoutes(fastify: FastifyInstance) {
  // Get all products
  fastify.get('/products', async (req, reply) => {
    try {
      const products = await Product.findAll();

      return reply.code(200).send({
        success: true,
        message: 'List of products',
        data: products,
      });
    } catch (err) {
      fastify.log.error(err as Error, '❌ Failed to fetch products');
      return reply.code(500).send({
        success: false,
        message: 'Internal Server Error',
      });
    }
  });

  // Add new product
  fastify.post('/add-new-product', async (request, reply) => {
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
  });
}
