
import { useEffect, useState } from 'react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import './App.css'

function App() {
  const [dashboard, setDashboard] = useState({
    total_products: 0,
    total_orders: 0,
    total_revenue: 0,
    low_stock_count: 0
  })

  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [stockFilter, setStockFilter] = useState('all')
  const [name, setName] = useState('')
  const [sku, setSku] = useState('')
  const [price, setPrice] = useState('')
  const [quantity, setQuantity] = useState('')
  const [editId, setEditId] = useState(null)
  const [orders, setOrders] = useState([])
  const [orderSearch, setOrderSearch] = useState('')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [stockMovements, setStockMovements] = useState([])
  const [movementFilter, setMovementFilter] = useState('all')
const [customerName, setCustomerName] = useState('')
const [selectedProduct, setSelectedProduct] = useState('')
const [orderQuantity, setOrderQuantity] = useState('')
const downloadPDF = () => {
  const doc = new jsPDF()

  doc.setFontSize(18)
  doc.text('Inventory Management Report', 14, 20)

  doc.setFontSize(11)
  doc.text(`Total Products: ${dashboard.total_products}`, 14, 35)
  doc.text(`Total Orders: ${dashboard.total_orders}`, 14, 42)
  doc.text(`Total Revenue: Rs. ${dashboard.total_revenue}`, 14, 49)
  doc.text(`Low Stock Products: ${dashboard.low_stock_count}`, 14, 56)

  autoTable(doc, {
    startY: 65,
    head: [['ID', 'Product Name', 'SKU', 'Price', 'Quantity']],
    body: products.map(product => [
      product.id,
      product.name,
      product.sku,
      product.price,
      product.quantity
    ])
  })

  doc.save('Inventory_Report.pdf')
}

  const productUrl = 'https://inventory-management-system-p9su.onrender.com/api/products/'

  const loadData = () => {
  fetch('https://inventory-management-system-p9su.onrender.com/api/orders/dashboard/')
    .then(response => response.json())
    .then(data => setDashboard(data))
    fetch('https://inventory-management-system-p9su.onrender.com/api/stock-movements/')
  .then(response => response.json())
  .then(data => setStockMovements(data))
    fetch('https://inventory-management-system-p9su.onrender.com/api/orders/')
  .then(response => response.json())
  .then(data => setOrders(data))

  const url = stockFilter === 'low'
    ? `${productUrl}?low_stock=true`
    : productUrl

  fetch(url)
    .then(response => response.json())
    .then(data => {
      console.log('Stock Filter:', stockFilter)
      console.log('API URL:', url)
      console.log('Products:', data)
      setProducts(data)
    })
}

useEffect(() => {
  loadData()
}, [stockFilter])
const createOrder = (e) => {
  e.preventDefault()

  if (!customerName || !selectedProduct || !orderQuantity) {
    alert('Please fill all fields')
    return
  }

  fetch('https://inventory-management-system-p9su.onrender.com/api/orders/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      customer_name: customerName,
      items: [
        {
          product: Number(selectedProduct),
          quantity: Number(orderQuantity)
        }
      ]
    })
  })
    .then(async response => {
  const data = await response.json()

  if (!response.ok) {
    console.log('Order Error:', data)
    throw new Error(JSON.stringify(data))
  }

  return data
})
    .then(() => {
      setCustomerName('')
      setSelectedProduct('')
      setOrderQuantity('')
      loadData()
      alert('Order created successfully')
    })
    .catch(error => alert(error.message))
}
const cancelOrder = (id) => {
  if (!window.confirm('Are you sure you want to cancel this order?')) {
    return
  }

  fetch(`https://inventory-management-system-p9su.onrender.com/api/orders/${id}/cancel/`, {
    method: 'POST'
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Order could not be cancelled')
      }
      return response.json()
    })
    .then(() => {
      loadData()
      alert('Order cancelled successfully')
    })
    .catch(error => alert(error.message))
}

const updateOrderStatus = (id, newStatus) => {
  if (newStatus === 'Cancelled') {
    cancelOrder(id)
    return
  }

  fetch(`https://inventory-management-system-p9su.onrender.com/api/orders/${id}/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      status: newStatus
    })
  })
    .then(async response => {
      const data = await response.json()

      if (!response.ok) {
        throw new Error(JSON.stringify(data))
      }

      return data
    })
    .then(() => {
      loadData()
      alert('Order status updated successfully')
    })
    .catch(error => alert(error.message))
}

const deleteOrder = (id) => {
  if (!window.confirm('Are you sure you want to delete this order?')) {
    return
  }

  fetch(`https://inventory-management-system-p9su.onrender.com/api/orders/${id}/`, {
    method: 'DELETE'
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Order could not be deleted')
      }

      loadData()
      alert('Order deleted successfully')
    })
    .catch(error => alert(error.message))
}


  
const editProduct = (product) => {
  setEditId(product.id)
  setName(product.name)
  setSku(product.sku)
  setPrice(product.price)
  setQuantity(product.quantity)
}

const addProduct = (e) => {
  e.preventDefault()

  const isEditing = editId !== null

  fetch(isEditing ? `${productUrl}${editId}/` : productUrl, {
    method: isEditing ? 'PUT' : 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name,
      sku,
      price,
      quantity: Number(quantity)
    })
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Product could not be saved')
      }
      return response.json()
    })
    .then(() => {
      setName('')
      setSku('')
      setPrice('')
      setQuantity('')
      setEditId(null)
      loadData()
      alert(isEditing ? 'Product updated successfully' : 'Product added successfully')
    })
    .catch(error => alert(error.message))
}

const updateStock = (id, currentQuantity) => {
  const newQuantity = window.prompt(
    'Enter new stock quantity:',
    currentQuantity
  )

  if (newQuantity === null) return

  if (newQuantity.trim() === '' || !Number.isInteger(Number(newQuantity)) || Number(newQuantity) < 0) {
    alert('Please enter a valid quantity')
    return
  }

  fetch(`${productUrl}${id}/update_stock/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      quantity: Number(newQuantity)
    })
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Stock could not be updated')
      }
      return response.json()
    })
    .then(() => {
      loadData()
      alert('Stock updated successfully')
    })
    .catch(error => alert(error.message))
}
  const deleteProduct = (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return
    }

    fetch(`${productUrl}${id}/`, {
      method: 'DELETE'
    })
      .then(response => {
        if (!response.ok) {
          throw new Error('Product could not be deleted')
        }

        loadData()
        alert('Product deleted successfully')
      })
      .catch(error => alert(error.message))
  }
    const filteredMovements = stockMovements.filter((movement) => {
    if (movementFilter === 'all') return true

    return movement.movement_type.toLowerCase() === movementFilter
  })
  const filteredOrders = orders.filter((order) => {
  return (
    order.customer_name.toLowerCase().includes(orderSearch.toLowerCase()) ||
    order.id.toString().includes(orderSearch)
  )
})

     return (
    <div className="app-layout">

      <aside className="sidebar">
        <h2>IMS</h2>

        <nav>
          <a href="#dashboard">Dashboard</a>
          <a href="#products">Products</a>
          <a href="#orders">Orders</a>
          <a href="#stock">Stock Management</a>
          <a href="#reports">Reports</a>
        </nav>
      </aside>

      <main className="main-content">
        <h1>Inventory Management System</h1>

      <div className="dashboard" id="dashboard">
        <div className="card">
          <h3>Total Products</h3>
          <h2>{dashboard.total_products}</h2>
        </div>

        <div className="card">
          <h3>Total Orders</h3>
          <h2>{dashboard.total_orders}</h2>
        </div>

        <div className="card">
          <h3>Total Revenue</h3>
          <h2>₹{dashboard.total_revenue}</h2>
        </div>

        <div className="card">
          <h3>Low Stock</h3>
          <h2>{dashboard.low_stock_count}</h2>
        </div>
      </div>

      <div className="product-section" id="products">
  <h2>Add New Product</h2>
        
        <form onSubmit={addProduct}>
         <input
  placeholder="Product Name"
  value={name}
  onChange={e => setName(e.target.value)}
  required
  minLength={2}
/>
         <input
  placeholder="SKU"
  value={sku}
  onChange={e => setSku(e.target.value)}
  required
  minLength={3}
/>
          <input type="number" placeholder="Price" value={price} onChange={e => setPrice(e.target.value)} min="0.01" step="0.01" required />
          <input type="number" placeholder="Quantity" value={quantity} onChange={e => setQuantity(e.target.value)} min="0" required />
          <button type="submit">
  {editId !== null ? 'Update Product' : 'Add Product'}
</button>
</form>
      </div>

      <div className="product-section" id="stock">
  <h2>Product List</h2>

  <div>
  <button
    type="button"
    onClick={() => {
      console.log('All Products clicked')
      setStockFilter('all')
    }}
  >
    All Products
  </button>

  <button
    type="button"
    onClick={() => {
      console.log('Low Stock clicked')
      setStockFilter('low')
    }}
  >
    Low Stock
  </button>
</div>
       
        <input
          placeholder="Search by name or SKU"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>SKU</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
  {products
    .filter(product =>
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.sku.toLowerCase().includes(search.toLowerCase())
    )
    .map(product => (
      <tr key={product.id}>
        <td>{product.id}</td>
        <td>{product.name}</td>
        <td>{product.sku}</td>
        <td>₹{product.price}</td>
        <td>{product.quantity}</td>
        <td>
          <button type="button" onClick={() => editProduct(product)}>
            Edit
          </button>

          <button type="button" onClick={() => deleteProduct(product.id)}>
            Delete
          </button>

          <button
            type="button"
            onClick={() => updateStock(product.id, product.quantity)}
          >
            Update Stock
          </button>
        </td>
      </tr>
    ))}
</tbody>
        </table>
      </div>
           <div className="product-section" id="orders">
  <h2>Create New Order</h2>

        <form onSubmit={createOrder}>
          <input
  type="text"
  placeholder="Customer Name"
  value={customerName}
  onChange={e => setCustomerName(e.target.value)}
  required
  minLength={2}
/>
          <select
  value={selectedProduct}
  onChange={e => setSelectedProduct(e.target.value)}
  required
>
            <option value="">Select Product</option>
            {products.map(product => (
              <option key={product.id} value={product.id}>
                {product.name} - Stock: {product.quantity}
              </option>
            ))}
          </select>

          <input
  type="number"
  placeholder="Order Quantity"
  value={orderQuantity}
  onChange={e => setOrderQuantity(e.target.value)}
  min="1"
  required
/>

          <button type="submit">Create Order</button>
        </form>
      </div>
     <div className="product-section">
  <h2>Order List</h2>

  <input
    type="text"
    placeholder="Search by Order ID or Customer Name"
    value={orderSearch}
    onChange={e => setOrderSearch(e.target.value)}
    className="order-search"
  />

  <table>
    <thead>
      <tr>
        <th>Order ID</th>
        <th>Customer Name</th>
        <th>Total Amount</th>
        <th>Status</th>
        <th>Date</th>
        <th>Action</th>
      </tr>
    </thead>

    <tbody>
      {filteredOrders.map(order => (
        <tr key={order.id}>
          <td>{order.id}</td>
          <td>{order.customer_name}</td>
          <td>₹{order.total_amount}</td>
          <td>
  <select
    className={`status-${order.status.toLowerCase()}`}
    value={order.status}
    onChange={e =>
      updateOrderStatus(order.id, e.target.value)
    }
    disabled={order.status === 'Cancelled'}
  >
    <option value="Pending">Pending</option>
    <option value="Processing">Processing</option>
    <option value="Completed">Completed</option>
    <option value="Cancelled">Cancelled</option>
  </select>
</td>
          <td>{new Date(order.created_at).toLocaleDateString()}</td>
 <td>
  <button
    type="button"
    onClick={() => setSelectedOrder(order)}
  >
    View Details
  </button>

  {order.status !== 'Cancelled' && (
    <button
      type="button"
      onClick={() => cancelOrder(order.id)}
    >
      Cancel Order
    </button>
  )}

  <button
    type="button"
    onClick={() => deleteOrder(order.id)}
  >
    Delete Order
  </button>
</td>
        </tr>
      ))}
    </tbody>
    </table>
</div>

<div className="product-section" id="reports">
  <h2>Reports Summary</h2>
  <button
  type="button"
  onClick={downloadPDF}
>
  Download PDF Report
</button>

  <div className="dashboard">

    <div className="card">
      <h3>Total Products</h3>
      <p>{dashboard.total_products}</p>
    </div>

    <div className="card">
      <h3>Total Orders</h3>
      <p>{dashboard.total_orders}</p>
    </div>

    <div className="card">
      <h3>Total Revenue</h3>
      <p>₹{dashboard.total_revenue}</p>
    </div>

    <div className="card">
      <h3>Low Stock Products</h3>
      <p>{dashboard.low_stock_count}</p>
    </div>

  </div>
  <h2>Stock Movement History</h2>
  <div className="movement-filters">
  <button
    onClick={() => setMovementFilter('all')}
    className={movementFilter === 'all' ? 'active' : ''}
  >
    All
  </button>

  <button
    onClick={() => setMovementFilter('in')}
    className={movementFilter === 'in' ? 'active' : ''}
  >
    IN
  </button>

  <button
    onClick={() => setMovementFilter('out')}
    className={movementFilter === 'out' ? 'active' : ''}
  >
    OUT
  </button>
</div>

<table>
  <thead>
    <tr>
      <th>ID</th>
      <th>Product</th>
      <th>Movement Type</th>
      <th>Quantity</th>
      <th>Note</th>
      <th>Date</th>
    </tr>
  </thead>

  <tbody>
    {filteredMovements.map((movement) => (
      <tr key={movement.id}>
        <td>{movement.id}</td>
        <td>{movement.product_name}</td>
        <td>
  <span className={`movement-badge ${movement.movement_type.toLowerCase()}`}>
    {movement.movement_type}
  </span>
</td>
        <td>{movement.quantity}</td>
        <td>{movement.note}</td>
        <td>{new Date(movement.created_at).toLocaleString()}</td>
      </tr>
    ))}
  </tbody>
</table>
</div>
{selectedOrder && (
  <div className="modal-overlay">
    <div className="order-modal">

      <h2>Order Details</h2>

      <p><strong>Order ID:</strong> {selectedOrder.id}</p>

      <p><strong>Customer Name:</strong> {selectedOrder.customer_name}</p>

      <p><strong>Total Amount:</strong> ₹{selectedOrder.total_amount}</p>

      <p><strong>Status:</strong> {selectedOrder.status}</p>

      <p><strong>Order Date:</strong> {new Date(selectedOrder.created_at).toLocaleDateString()}</p>

      <h3>Product Details</h3>

      {selectedOrder.items?.map((item, index) => {
        const product = products.find(
          p => p.id === item.product
        )

        return (
          <p key={index}>
            {product ? product.name : 'Unknown Product'}
            {' - Quantity: '}
            {item.quantity}
            {' - Price: ₹'}
            {item.price}
          </p>
        )
      })}

      <button
        type="button"
        onClick={() => setSelectedOrder(null)}
      >
        Close
      </button>

    </div>
  </div>
)}

</main>
    </div>
  )
}

export default App
