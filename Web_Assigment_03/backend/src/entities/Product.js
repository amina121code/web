import { EntitySchema } from "typeorm"

const Product = new EntitySchema({
    name: 'Product',
    tableName: 'products',

    columns: {
        id: {
            primary: true,
            type: 'int',
            generated: true
        },

        name: {
            type: 'varchar'
        },

        description: {
            type: 'text',
            nullable: true
        },

        price: {
            type: 'decimal',
            precision: 10,
            scale: 2
        }
    },

    relations: {
        category: {
            type: 'many-to-one',
            target: 'Category',
            inverseSide: 'products',
            joinColumn: true,
            nullable: false
        }
    }
})

export default Product
