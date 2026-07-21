# 🎯 Frontend-Backend Connection Setup Guide

## Project Structure Overview
```
Grocery/
├── Backend/              (Express.js API Server - Port 5000)
│   ├── controllers/     (Business logic for each feature)
│   ├── models/          (Database schemas)
│   ├── routes/          (API endpoints)
│   └── index.js         (Main backend file)
│
└── GoGrocey/client/     (React Frontend - Port 5173)
    └── src/
        ├── context/     (State management with AppContext)
        ├── pages/       (Page components)
        └── config/      (API configuration)
```

---

## ✅ Quick Start (3 Commands)

### Terminal 1 - Start Backend
```bash
cd Backend
npm run dev
# Output: Server is running on port 5000
```

### Terminal 2 - Start Frontend
```bash
cd GoGrocey/client
npm run dev
# Output: Local: http://localhost:5173
```

### Terminal 3 - (Optional) Start Database
```bash
mongod
# Make sure MongoDB is running on localhost:27017
```

---

## 🔗 How the Connection Works

### **The Flow:**
1. **User clicks button** → React component triggers
2. **Frontend makes API call** using axios → `axios.get('/api/product/list')`
3. **Request is built** using environment variable → `http://localhost:5000/api/product/list`
4. **Backend receives request** → Express router matches the route
5. **Controller processes** → Database query executed
6. **Response sent back** → Frontend receives data
7. **UI updates** → React re-renders with new data

### **Example: Fetching Products**
```
Frontend sends: GET http://localhost:5000/api/product/list
            ↓
Backend receives at: app.use("/api/product", productRoutes)
            ↓
Route handler: router.get("/list", getProducts)
            ↓
Controller executes: const products = await Product.find({})
            ↓
Response returns: [{ _id: "123", name: "Rice", price: 50 }, ...]
            ↓
Frontend receives in axios response: response.data
            ↓
React updates state and UI displays products
```

---

## 🛠️ Environment Variables Configuration

### **Frontend (.env)**
Location: `GoGrocey/client/.env`

```env
VITE_BACKEND_URL=http://localhost:5000
```

This tells React where to find your backend API.

### **Backend (.env)**
Location: `Backend/.env`

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/GoGrocery
JWT_SECRET=your-secret-key-here
NODE_ENV=development

# Optional: Cloudinary for image uploads
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

---

## 🚀 What Each Part Does

### **Backend (Express.js)**
- **Port**: 5000
- **Job**: Receive requests, process data, talk to database
- **Key files**:
  - `routes/` → Defines which URLs are available
  - `controllers/` → Contains the logic for each route
  - `models/` → Defines database structure

### **Frontend (React + Vite)**
- **Port**: 5173
- **Job**: Display UI, handle user interactions, send requests to backend
- **Key files**:
  - `context/AppContext.jsx` → Manages global state and API calls
  - `pages/` → Page components that users see
  - `config/api.js` → API configuration

### **Axios Setup** (How frontend talks to backend)
```javascript
// In AppContext.jsx
axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL;  // Set to http://localhost:5000
axios.defaults.withCredentials = true;  // Allow cookies for authentication

// Then in your code:
const response = await axios.get('/api/product/list');
// Full URL becomes: http://localhost:5000/api/product/list
```

---

## 📡 Available API Endpoints

### **Products**
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/product/list` | Get all products |
| POST | `/api/product/add-product` | Add new product (seller only) |
| GET | `/api/product/id` | Get single product by ID |
| POST | `/api/product/stock` | Update product stock |

### **Users**
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/user/register` | Register new user |
| POST | `/api/user/login` | Login user |
| POST | `/api/user/logout` | Logout user |

### **Cart**
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cart` | Get cart items |
| POST | `/api/cart/add` | Add item to cart |
| POST | `/api/cart/remove` | Remove item from cart |

### **Orders**
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/order/create` | Create order |
| GET | `/api/order/list` | Get user orders |

---

## 🧪 Testing the Connection

### **Test 1: Backend is Running**
```bash
Open browser: http://localhost:5000/
Should show: "Hello World"
```

### **Test 2: Frontend Can Call Backend**
1. Start both (Backend on 5000, Frontend on 5173)
2. Open browser DevTools (F12)
3. Go to Console tab
4. Navigate to Products page
5. Look for: "Products fetched successfully: [...]"

### **Test 3: Check Network Requests**
1. Open DevTools → Network tab
2. Navigate to Products page
3. Look for request to: `localhost:5000/api/product/list`
4. Status should be: `200` (success)

---

## ❌ Common Issues & Fixes

### **Issue 1: "Cannot connect to server"**
```
Error: ERR_INTERNET_DISCONNECTED

Fix:
1. Check Backend is running on port 5000
2. Terminal should show: "Server is running on port 5000"
3. Test: http://localhost:5000/ should show "Hello World"
```

### **Issue 2: CORS Error (blocked by browser)**
```
Error: Access to XMLHttpRequest has been blocked by CORS policy

Fix:
Already configured! Backend has:
app.use(cors({ origin: allowedOrigins, credentials: true }));
Make sure frontend is on: http://localhost:5173
```

### **Issue 3: Products not loading**
```
Empty product list showing

Fix:
1. Check if products exist in MongoDB
2. Open DevTools Console
3. Look for error messages
4. Products should fetch automatically when page loads
```

### **Issue 4: "MongoError: connect ECONNREFUSED"**
```
MongoDB connection failed

Fix:
1. Install MongoDB: https://www.mongodb.com/try/download/community
2. Start MongoDB service:
   - Windows: Use MongoDB Compass
   - Or in terminal: mongod
3. Check connection in Backend/.env: MONGO_URI=mongodb://localhost:27017/GoGrocery
```

---

## 📝 Files Modified for This Setup

✅ `Backend/controllers/product.controller.js` - Fixed response format
✅ `GoGrocey/client/src/context/AppContext.jsx` - Added real API calls
✅ `GoGrocey/client/src/pages/Products.jsx` - Removed duplicate code
✅ `GoGrocey/client/src/config/api.js` - Uses environment variables

---

## 🎓 Next Steps

1. **Test the current setup** by following "Testing the Connection" section
2. **Add authentication** - Wire up login/register endpoints
3. **Add cart functionality** - Connect cart operations to backend
4. **Add order processing** - Wire up order creation and payment
5. **Deploy** - Later move from localhost to real server

---

## 💡 Pro Tips

### **Use Postman to test backend**
- Download: https://www.postman.com/
- Test individual endpoints without frontend
- Useful for debugging backend issues

### **Check browser DevTools Network tab**
- F12 → Network tab
- See all requests sent to backend
- Check response status and data

### **Keep console.logs for debugging**
- Already added: `console.log("Products fetched successfully:", response.data);`
- Check DevTools Console to verify data is loading

---

## 📞 Summary of What Happens When You Click "Products"

1. Browser loads React app (frontend on port 5173)
2. App Context hook runs `fetchProducts()`
3. Axios makes GET request to `http://localhost:5000/api/product/list`
4. Backend receives request, queries MongoDB
5. Backend returns array of products
6. Frontend displays products on screen

**That's it!** The frontend-backend connection is working when you see products displayed.

---

**Happy Coding! 🚀**
