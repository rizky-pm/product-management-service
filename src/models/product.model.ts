import { DataTypes, Model, Optional } from 'sequelize';
import { Sequelize } from 'sequelize';

interface ProductAttributes {
  id: string;
  name: string;
  price: number;
  stock: number;
  is_sell: boolean;
  created_at?: Date;
  updated_at?: Date;
}

type ProductCreationAttributes = Optional<ProductAttributes, 'id'>;

export class Product
  extends Model<ProductAttributes, ProductCreationAttributes>
  implements ProductAttributes
{
  public id!: string;
  public name!: string;
  public price!: number;
  public stock!: number;
  public is_sell!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export function initProductModel(sequelize: Sequelize) {
  Product.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      is_sell: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      tableName: 'products',
      timestamps: true,
      underscored: true,
    }
  );

  return Product;
}
