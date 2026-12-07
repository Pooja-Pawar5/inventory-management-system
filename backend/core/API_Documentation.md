# Inventory & Order Management System – API Documentation

## 1. Project Information

**Project Name:** Inventory & Order Management System  
**Backend:** Python – Django REST Framework  
**Frontend:** React.js  
**Database:** PostgreSQL  
**API Type:** REST API

**Base URL (Local):**
`http://127.0.0.1:8000/api/`

## 2. Product APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/products/` | Get all products |
| POST | `/products/` | Add a new product |
| GET | `/products/{id}/` | Get product by ID |
| PUT/PATCH | `/products/{id}/` | Update product |
| DELETE | `/products/{id}/` | Delete product |
| PATCH | `/products/{id}/update_stock/` | Update product stock |

### Add Product – POST `/products/`

Request:
```json
{
  "name": "Laptop",
  "sku": "LAP001",
  "price": "40000.00",
  "quantity": 10
}
```

### Search Products

`GET /products/?search=laptop`

Search by product name or SKU.

### Low Stock Products

`GET /products/?low_stock=true`

Returns products with quantity below 10.

### Update Stock

`PATCH /products/1/update_stock/`

Request:
```json
{
  "quantity": 20
}
```


## 3. Order APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/orders/` | Get all orders |
| POST | `/orders/` | Create a new order |
| GET | `/orders/{id}/` | Get order details |
| PUT/PATCH | `/orders/{id}/` | Update order |
| DELETE | `/orders/{id}/` | Delete order |
| GET | `/orders/dashboard/` | Get dashboard data |
| POST | `/orders/{id}/cancel/` | Cancel an order |

### Create Order – POST `/orders/`

Request:
```json
{
  "customer_name": "Rahul",
  "items": [
    {
      "product": 1,
      "quantity": 2
    }
  ]
}
```

The system automatically:
- Checks product availability.
- Calculates the total amount.
- Reduces product stock.
- Creates stock movement records.

### Order Status

Available statuses:
- Pending
- Processing
- Completed
- Cancelled

### Cancel Order

`POST /orders/1/cancel/`

When an order is cancelled, the system restores the product stock and creates an IN stock movement record.

## 4. Dashboard API

**GET** `/orders/dashboard/`

Returns:
- Total products
- Total orders
- Total revenue from completed orders
- Low stock count
- Five recent orders

## 5. Stock Movement APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/stock-movements/` | Get stock movement history |
| GET | `/stock-movements/{id}/` | Get movement details |

Movement types:
- OUT – Stock reduced when an order is created.
- IN – Stock restored when an order is cancelled.

## 6. Validations

- Product name cannot be empty.
- SKU cannot be empty.
- Product price must be greater than zero.
- At least one product is required in an order.
- Order quantity cannot exceed available stock.
- Stock quantity cannot be negative when updating stock.

## 7. Database Models

The project contains four main models:

1. Product
2. Order
3. OrderItem
4. StockMovement

### Relationships

- One Order can contain multiple OrderItems.
- One Product can appear in multiple OrderItems.
- One Product can have multiple StockMovements.

## 8. API Testing

APIs can be tested using the Django REST Framework browsable API or Postman.

**Local API Root:**
`http://127.0.0.1:8000/api/`

## 9. Error Responses

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 204 | Resource deleted successfully |
| 400 | Invalid request or validation error |
| 404 | Resource not found |
| 500 | Internal server error |

### Example: Insufficient Stock

```json
{
  "non_field_errors": [
    "Insufficient stock for Laptop. Available stock: 1"
  ]
}