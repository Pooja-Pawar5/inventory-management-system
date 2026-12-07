
# Inventory & Order Management System

## About Project
This is my Full Stack Development project. I created this project to manage products, stock and customer orders in one place.

## Technologies Used
- Frontend: React.js, HTML, CSS, JavaScript
- Backend: Python, Django, Django REST Framework
- Database: SQLite

## Project Features
- Dashboard to see total products, orders and revenue
- Add new products
- Edit and delete products
- Search products
- Check low stock products
- Create new customer orders
- Search orders by customer name or order ID
- Update order status
- View order details
- Cancel orders
- Update product stock
- View stock history
- Generate and download PDF reports

## How to Run the Project

### Backend
1. Open the backend folder.
2. Activate the virtual environment.
3. Install the required packages.
4. Run migrations.

Commands:

```bash
pip install django djangorestframework
python manage.py migrate
python manage.py runserver
```

### Frontend
Open another terminal and go to the frontend folder.

```bash
npm install
npm run dev
```

## API URLs
- Products: `/api/products/`
- Orders: `/api/orders/`
- Stock Movements: `/api/stock-movements/`
- Dashboard: `/api/orders/dashboard/`

## Developed By
Full Stack Development Project
