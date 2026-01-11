# UNICAN - Order, Cart, Delivery & Payment Implementation Summary

## Overview
This document summarizes the complete implementation of order management, cart functionality, delivery assignment, and payment processing for the UNICAN University Canteen Management System.

## 🎯 Features Implemented

### 1. **Backend Implementation**

#### Models Created
- **Order Model** (`Backend/models/order.model.js`)
  - Stores order details including items, beverages, delivery location, payment method
  - Tracks order status: `pending`, `assigned`, `on_the_way`, `delivered`, `payment_confirmed`, `cancelled`
  - Links to user, shop, and delivery person

- **Cart Model** (`Backend/models/cart.model.js`)
  - Stores user's cart items
  - Supports single shop per cart
  - Includes beverage selection

#### Controllers Created
- **Cart Controllers** (`Backend/controllers/cart.controllers.js`)
  - `getCart` - Get user's cart
  - `addToCart` - Add item to cart
  - `removeFromCart` - Remove item from cart
  - `updateCartItemQuantity` - Update item quantity
  - `clearCart` - Clear entire cart
  - `updateBeverage` - Update beverage selection

- **Order Controllers** (`Backend/controllers/order.controllers.js`)
  - `placeOrder` - Create order from cart
  - `getUserOrders` - Get orders for current user
  - `getOwnerOrders` - Get orders for shop owner
  - `getDeliveryPersonOrders` - Get orders assigned to delivery person
  - `assignDeliveryPerson` - Assign order to delivery person (owner only)
  - `updateOrderStatus` - Update order status (delivery person)
  - `getOrderById` - Get single order details
  - `getDeliveryPersons` - Get list of all delivery persons

#### Routes Created
- **Cart Routes** (`Backend/routes/cart.routes.js`)
  - `GET /api/cart` - Get cart
  - `POST /api/cart/add` - Add to cart
  - `DELETE /api/cart/remove/:itemId` - Remove from cart
  - `PUT /api/cart/update-quantity/:itemId` - Update quantity
  - `DELETE /api/cart/clear` - Clear cart
  - `PUT /api/cart/beverage` - Update beverage

- **Order Routes** (`Backend/routes/order.routes.js`)
  - `POST /api/order/place` - Place order
  - `GET /api/order/my-orders` - Get user orders
  - `GET /api/order/owner-orders` - Get owner orders
  - `GET /api/order/delivery-orders` - Get delivery person orders
  - `POST /api/order/assign/:orderId` - Assign delivery person
  - `PUT /api/order/update-status/:orderId` - Update order status
  - `GET /api/order/:orderId` - Get order by ID
  - `GET /api/order/delivery-persons/list` - Get delivery persons list

#### Utilities Created
- **Delivery Charge Calculator** (`Backend/utils/deliveryCharge.js`)
  - Base charge: 20৳
  - Additional 5৳ per floor above ground floor
  - Floor 1 = 25৳, Floor 5 = 45৳, Floor 9 = 65৳

- **Kitchen Seeder** (`Backend/utils/seedKitchens.js`)
  - Script to seed fixed kitchen data (Olympia, Khans Kitchen, Brew, Neptune, CP)
  - Includes all menu items with prices and categories

#### Updated Routes
- **Item Routes** - Added `GET /api/item/shop/:shopId` to get items by shop

---

### 2. **Frontend Implementation**

#### Redux Slices Created
- **Cart Slice** (`Frontend/src/redux/cartSlice.js`)
  - Manages cart state
  - Actions: `setCartData`, `setLoading`, `setError`, `clearCart`

- **Order Slice** (`Frontend/src/redux/orderSlice.js`)
  - Manages order state for users, owners, and delivery persons
  - Actions: `setUserOrders`, `setOwnerOrders`, `setDeliveryOrders`, `addOrder`, `updateOrder`

#### Hooks Created
- **useGetCart** - Fetch and manage cart data
- **useGetUserOrders** - Fetch user's orders
- **useGetOwnerOrders** - Fetch owner's orders (auto-refresh every 10s)
- **useGetDeliveryOrders** - Fetch delivery person's orders (auto-refresh every 10s)
- **useGetAllShops** - Fetch all kitchens for UIU campus

#### Pages Created
- **Checkout Page** (`Frontend/src/pages/Checkout.jsx`)
  - Order summary with item breakdown
  - Delivery location form (name, phone, room, floor)
  - Beverage selection (Water, Coke, Sprite)
  - Payment method selection (bKash, Nagad, Cash on Delivery)
  - Automatic delivery charge calculation
  - Place order functionality

- **Orders Page** (`Frontend/src/pages/Orders.jsx`)
  - Display all user orders
  - Order status tracking
  - Order details (items, total, delivery location, payment method)

- **Owner Orders Page** (`Frontend/src/pages/OwnerOrders.jsx`)
  - Display incoming orders
  - Assign delivery persons to orders
  - View order details and customer information
  - Separate sections for pending and completed orders

- **Shop Detail Page** (`Frontend/src/pages/ShopDetail.jsx`)
  - Display kitchen details
  - Show all menu items for the kitchen
  - Add items to cart directly from shop page

#### Components Created/Updated
- **ShopCard** - Display kitchen cards with image and item count
- **ItemCard** - Display food items with add to cart functionality
- **UserDashboard** - Updated to show kitchens instead of shops
- **Nav** - Updated with cart icon and count, order links
- **DeliveryBoy** - Complete rewrite for order management
  - View assigned orders
  - Update order status (assigned → on_the_way → delivered → payment_confirmed)
  - Customer contact information

#### Updated Components
- **UserDashboard** - Shows categories and kitchens
- **Nav** - Cart icon with count, order navigation
- **App.jsx** - Added routes for checkout, orders, shop detail, owner orders

---

## 🔄 Order Flow

### User Flow
1. User browses kitchens → Selects kitchen → Views items
2. User adds items to cart → Cart icon shows count
3. User clicks cart/checkout → Fills delivery information
4. User selects beverage (optional) → Chooses payment method
5. User places order → Order status: `pending`
6. User can track order status in "My Orders"

### Owner Flow
1. Owner sees incoming orders in "My Orders"
2. Owner views order details (items, customer info, location)
3. Owner selects delivery person from dropdown
4. Owner assigns order → Order status: `assigned`
5. Delivery person receives notification

### Delivery Person Flow
1. Delivery person sees assigned orders
2. Clicks "Start Delivery" → Order status: `on_the_way`
3. Delivers food → Clicks "Mark as Delivered" → Order status: `delivered`
4. If COD, confirms payment → Order status: `payment_confirmed`

---

## 📊 Database Schema

### Order Schema
```javascript
{
  user: ObjectId (ref: User),
  shop: ObjectId (ref: Shop),
  items: [{
    item: ObjectId (ref: Item),
    quantity: Number,
    price: Number
  }],
  beverage: {
    name: String (Water/Coke/Sprite),
    price: Number
  },
  deliveryLocation: {
    name: String,
    mobileNumber: String,
    roomNumber: String,
    floor: Number (1-9)
  },
  subtotal: Number,
  deliveryCharge: Number,
  total: Number,
  paymentMethod: String (bKash/Nagad/Cash on Delivery),
  status: String,
  deliveryPerson: ObjectId (ref: User),
  assignedAt: Date,
  deliveredAt: Date
}
```

### Cart Schema
```javascript
{
  user: ObjectId (ref: User),
  shop: ObjectId (ref: Shop),
  items: [{
    item: ObjectId (ref: Item),
    quantity: Number,
    price: Number
  }],
  beverage: {
    name: String,
    price: Number
  }
}
```

---

## 🚀 Setup Instructions

### Backend Setup
1. Install dependencies: `cd Backend && npm install`
2. Create `.env` file with required variables
3. Seed kitchens (optional): Run `node Backend/utils/seedKitchens.js`
4. Start server: `npm run dev`

### Frontend Setup
1. Install dependencies: `cd Frontend && npm install`
2. Start dev server: `npm run dev`

### Kitchen Seeding
To seed the fixed kitchen data, run:
```bash
cd Backend
node utils/seedKitchens.js
```

This will create:
- 5 kitchens (Olympia, Khans Kitchen, Brew, Neptune, CP)
- All menu items with prices and categories
- Default owner account (owner@uiu.edu / password123)

---

## 🎨 UI/UX Features

- **Cart Icon** - Shows item count, links to checkout
- **Order Status Badges** - Color-coded status indicators
- **Real-time Updates** - Owner and delivery dashboards auto-refresh every 10s
- **Responsive Design** - Works on mobile and desktop
- **Loading States** - Spinners during API calls
- **Error Handling** - User-friendly error messages

---

## 🔐 Security & Validation

- All routes protected with `isAuth` middleware
- Role-based access control
- Owner can only assign orders from their own shops
- Delivery person can only update orders assigned to them
- Input validation for delivery location and payment method

---

## 📝 Notes

- Delivery charge calculation is automatic based on floor number
- Cart is cleared after order placement
- Orders are sorted by creation date (newest first)
- Real-time order updates via polling (10s interval)
- Beverage selection is optional
- Payment method is saved with order for tracking

---

## 🐛 Known Limitations

1. Real-time updates use polling (not WebSockets)
2. Map view for delivery persons not implemented (can be added with Google Maps/Mapbox)
3. Order cancellation not implemented
4. Order history filtering/search not implemented
5. Push notifications not implemented

---

## ✅ Testing Checklist

- [x] Add items to cart
- [x] Update cart item quantities
- [x] Remove items from cart
- [x] Select beverage
- [x] Place order with delivery information
- [x] View user orders
- [x] Owner sees incoming orders
- [x] Owner assigns delivery person
- [x] Delivery person sees assigned orders
- [x] Delivery person updates order status
- [x] Delivery charge calculation
- [x] Payment method selection
- [x] Order status tracking

---

## 🎯 Future Enhancements

1. WebSocket integration for real-time updates
2. Google Maps integration for delivery tracking
3. Push notifications for order updates
4. Order cancellation functionality
5. Order history search and filtering
6. Rating and review system
7. Order analytics dashboard
8. Multi-language support
9. SMS notifications
10. Order scheduling (pre-order)

---

## 📞 Support

For issues or questions, please refer to the main README.md or contact the development team.
