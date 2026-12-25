import { EntitySchema } from 'typeorm'

const Cart = new EntitySchema({
    name: 'Cart',
    tableName: 'carts',

    columns: {
        id: {
            primary: true,
            type: 'int',
            generated: true
        },

        quantity: {
            type: 'int',
            default: 1
        }
    },

    relations: {
        user: {
            type: 'many-to-one',
            target: 'User',
            joinColumn: true,
            nullable: false
        },

        product: {
            type: 'many-to-one',
            target: 'Product',
            joinColumn: true,
            nullable: false
        }
    }
})

export default Cart
