
import { EntitySchema } from 'typeorm'

const User = new EntitySchema({
    name: 'User',
    tableName: 'users',

    columns: {
        id: {
            primary: true,
            type: 'int',
            generated: true
        },

        username: {
            type: 'varchar'
        },

        email: {
            type: 'varchar',
            unique: true
        },

        password: {
            type: 'varchar'
        }
    }
})

export default User
