import { EntitySchema } from 'typeorm'

const Order = new EntitySchema({
    name: 'Order',
    tableName: 'orders',

    columns: {
        id: {
            primary: true,
            type: 'int',
            generated: true
        },

        items: {
            type: 'jsonb'
        },

        totalAmount: {
            type: 'decimal',
            precision: 10,
            scale: 2
        },

        paymentMethod: {
            type: 'varchar',
            default: 'Mock Card'
        },

        status: {
            type: 'varchar',
            default: 'Confirmed'
        },

        createdAt: {
            type: 'timestamp',
            createDate: true
        }
    },

    relations: {
        user: {
            type: 'many-to-one',
            target: 'User',
            joinColumn: true,
            nullable: false
        }
    }
})

export default Order
