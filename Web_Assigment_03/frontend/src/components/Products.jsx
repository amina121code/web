import { memo, useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
    useReactTable,
    getCoreRowModel,
    getSortedRowModel,
    getPaginationRowModel,
    flexRender
} from '@tanstack/react-table'

import { fetchProducts, fetchCategories } from '../features/productSlice/productSlice'
import { addToCart } from '../features/CartSlice/CartSlice'
import { increment, decrement, reset } from '../features/CounterSlice/CounterSlice'

const Products = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()

    const { items, categories, loading, error } = useSelector((state) => state.products)
    const { isAuthenticated } = useSelector((state) => state.auth)
    const quantity = useSelector((state) => state.counter.quantity)

    const [search, setSearch] = useState('')
    const [category, setCategory] = useState('All')
    const [sorting, setSorting] = useState([])
    const [message, setMessage] = useState('')

    useEffect(() => {
        dispatch(fetchCategories())
    }, [dispatch])

    useEffect(() => {
        dispatch(fetchProducts({ search, category }))
    }, [dispatch, search, category])

    const handleAddToCart = async (productId) => {
        if (!isAuthenticated) {
            navigate('/login')
            return
        }

        setMessage('')
        const result = await dispatch(addToCart({ productId, quantity }))
        if (addToCart.fulfilled.match(result)) {
            setMessage('Added to cart!')
            dispatch(reset())
        } else {
            setMessage(result.payload || 'Failed to add to cart')
        }
    }

    const columns = useMemo(
        () => [
            {
                accessorKey: 'id',
                header: 'ID'
            },
            {
                accessorKey: 'name',
                header: 'Name'
            },
            {
                id: 'category',
                header: 'Category',
                accessorFn: (row) => row.category?.name || ''
            },
            {
                accessorKey: 'description',
                header: 'Description'
            },
            {
                accessorKey: 'price',
                header: 'Price',
                cell: (info) => `$${Number(info.getValue()).toFixed(2)}`
            },
            {
                id: 'actions',
                header: 'Action',
                enableSorting: false,
                cell: ({ row }) => (
                    <button onClick={() => handleAddToCart(row.original.id)}>
                        Add to Cart
                    </button>
                )
            }
        ],
        [isAuthenticated, quantity]
    )

    const table = useReactTable({
        data: items,
        columns,
        state: { sorting },
        onSortingChange: setSorting,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: {
            pagination: { pageSize: 5 }
        }
    })

    return (
        <div>
            <h2>Products</h2>

            <div>
                <input
                    type="text"
                    placeholder="Search products..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />{' '}

                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                >
                    <option value="All">All Categories</option>
                    {categories.map((cat) => (
                        <option key={cat.id} value={cat.name}>
                            {cat.name}
                        </option>
                    ))}
                </select>
            </div>

            <br />

            <div>
                <span>Quantity to add: </span>
                <button onClick={() => dispatch(decrement())}>-</button>{' '}
                <span>{quantity}</span>{' '}
                <button onClick={() => dispatch(increment())}>+</button>
            </div>

            {message && <p>{message}</p>}
            {error && <p>{error}</p>}
            {loading && <p>Loading products...</p>}

            <br />

            <table border="1" cellPadding="8">
                <thead>
                    {table.getHeaderGroups().map((headerGroup) => (
                        <tr key={headerGroup.id}>
                            {headerGroup.headers.map((header) => (
                                <th
                                    key={header.id}
                                    onClick={header.column.getToggleSortingHandler()}
                                    style={{ cursor: header.column.getCanSort() ? 'pointer' : 'default' }}
                                >
                                    {flexRender(
                                        header.column.columnDef.header,
                                        header.getContext()
                                    )}
                                    {{
                                        asc: ' ▲',
                                        desc: ' ▼'
                                    }[header.column.getIsSorted()] ?? null}
                                </th>
                            ))}
                        </tr>
                    ))}
                </thead>

                <tbody>
                    {table.getRowModel().rows.length === 0 ? (
                        <tr>
                            <td colSpan={columns.length}>No products found</td>
                        </tr>
                    ) : (
                        table.getRowModel().rows.map((row) => (
                            <tr key={row.id}>
                                {row.getVisibleCells().map((cell) => (
                                    <td key={cell.id}>
                                        {flexRender(
                                            cell.column.columnDef.cell,
                                            cell.getContext()
                                        )}
                                    </td>
                                ))}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>

            <br />

            <div>
                <button
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                >
                    Previous
                </button>{' '}
                <span>
                    Page {table.getState().pagination.pageIndex + 1} of{' '}
                    {table.getPageCount() || 1}
                </span>{' '}
                <button
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                >
                    Next
                </button>
            </div>
        </div>
    )
}

export default memo(Products)
