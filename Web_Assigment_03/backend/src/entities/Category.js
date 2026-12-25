
import { EntitySchema } from "typeorm"

const Category = new EntitySchema({
    name: 'Category',
    tableName: 'categories',

    columns: {
        id: {
            primary: true,
            type: 'int',
            generated: true
        },
        name: {
            type: 'varchar',
            unique: true
        }
    }
})

export default Category