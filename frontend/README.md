# TradePay

A buyer-focused e-commerce app built with [Expo](https://expo.dev) and file-based routing. Buyers browse products, manage wishlist and cart, pay via an in-app wallet, and track orders.

---

## Buyer app – logic and flow

This section describes how the **buyer** side of TradePay works: navigation, screens, data flow, and where logic lives.

### Navigation structure

- **Tabs** (bottom bar): Home, Wishlist, Cart, Live, Profile.  
  Defined in `app/buyer/(tabs)/_layout.tsx`. The Cart tab shows a badge with total cart item count (from `CartContext`).

- **Stack** (over the tabs): All other buyer screens are pushed on top of the tab stack.  
  Defined in `app/buyer/_layout.tsx`:
  - **ProductDetail** – product page (from Home/Wishlist/Cart)
  - **Checkout** – order summary and place order
  - **OrderConfirmation** – after placing an order
  - **Orders** – list of user orders
  - **Notifications** – list of notifications
  - **Wallet** – balance, top-up, transactions
  - **QRScanner** – scan QR (e.g. product link / ID)

Flow: user stays in `(tabs)` for main browsing; tapping a product, checkout, profile menu items, or the header QR button opens the corresponding stack screen.

---

### Home tab (`app/buyer/(tabs)/index.tsx`)

**Purpose:** Main discovery and entry point. Search, scan, browse categories and product sliders, add to wishlist or open product details.

**Data and context:**

- **Products:** `useSellerProducts()` from `SellerProductsContext` – list of products (seller-added + mock). Used for Deal of the Day, Trending, Recommended, and search.
- **Wishlist:** `useWishlist()` from `WishlistContext` – `toggleWishlist(product)`, `isInWishlist(productId)` to show filled/outline heart and add/remove from wishlist.
- **Theme:** `useTheme()` for light/dark (section titles, cards, backgrounds).

**Layout and behavior (top to bottom):**

1. **Header**
   - Search: `TextInput` filters `products` by name (client-side); filtered list drives “Recommended for you” at the bottom.
   - QR button: navigates to `/buyer/QRScanner`.

2. **All Featured (categories)**
   - Horizontal list of category chips (Beauty, Fashion, Kids, Men, Women, Gadgets) from `CATEGORIES`. Sort/Filter buttons are UI-only (no logic yet).

3. **Limited time offers (promo slider)**
   - Horizontal slider of two promo cards: “50–40% OFF” and “Flash Sale” from `FEATURED_DEALS`. Same translucent orange style; “Shop now” is present but not wired to a specific route.

4. **Deal of the Day**
   - Section title + countdown text (“22h 55m 20s remaining”) + “View all”.  
   - Horizontal `FlatList` of **up to 12 products** (`dealOfDayProducts = products.slice(0, 12)`).  
   - Each card: image, name, rating, sold count, price (and original price if present), **heart icon** that toggles wishlist (no navigation). Tapping the card opens `ProductDetail` with `id`.

5. **Special Offers**
   - Single banner (card + image) for “Special Offers” from `SPECIAL_OFFER`. Tappable; no navigation/params yet.

6. **Trending Products**
   - “View all” + horizontal list of **up to 12 products** (`trendingProducts = products.slice(0, 12)`).  
   - Each card: image, name, price, **heart** for wishlist. Card press → `ProductDetail`.

7. **Hot Summer Sale**
   - Full-width image banner with overlay text (title + date). From `HOT_SALE`. No route.

8. **New Arrivals**
   - Full-width image banner with overlay and “50% OFF” badge. From `NEW_ARRIVAL`. No route.

9. **Up to 40% OFF**
   - Simple orange banner. No route.

10. **Recommended for you**
    - **Filtered by search:** uses `filteredProducts` (when search is empty, shows all products).  
    - Two-column grid; each card shows image, discount badge if applicable, **heart** for wishlist, name, price, original price, “Sold X”. Card press → `ProductDetail`.

**Logic summary:**

- **Search:** `filteredProducts = products.filter(name includes search)`; only “Recommended for you” uses it.
- **Wishlist:** Heart on Deal of the Day, Trending, and Recommended cards calls `toggleWishlist(item)`; icon is `heart` if `isInWishlist(item.id)` else `heart-outline`. Tapping the card does not trigger wishlist.
- **Navigation:** Card press → `router.push({ pathname: '/buyer/ProductDetail', params: { id: product.id } })`; QR button → `router.push('/buyer/QRScanner')`.

---

### Wishlist tab (`app/buyer/(tabs)/wishlist.tsx`)

**Purpose:** Show saved products and allow remove or open product.

**Data:** `useWishlist()` – `wishlist` (array of `Product`), `removeFromWishlist(productId)`.

**Flow:**

- **Empty:** Renders empty state: “Your wishlist is empty” and short hint to use the heart on product cards or product pages.
- **Has items:** Header “Wishlist” + “X items”, then a **two-column** `FlatList` of cards (image, name, price).  
  - **Tap card** → `router.push(ProductDetail, { id })`.  
  - **Tap heart on card** → `removeFromWishlist(item.id)` (removes from list; no navigation).

Wishlist state is global (`WishlistContext`), so adding/removing on Home or ProductDetail updates this tab immediately.

---

### Cart tab (`app/buyer/(tabs)/cart.tsx`)

**Purpose:** Show cart items, adjust quantity, remove items, proceed to checkout.

**Data:** `useCart()` – `items` (array of `{ product, quantity }`), `updateQuantity(productId, quantity)`, `removeFromCart(productId)`, `totalPrice`, `totalItems`.

**Flow:**

- **Empty:** “Your cart is empty” + hint to add from Home.
- **Has items:** Header “Cart (X items)”, list of items (image, name, price, quantity +/- and remove). Footer shows **Total** and **Checkout** button.  
  - **Checkout** → `router.push('/buyer/Checkout')` (only if `items.length > 0`).

Cart is global (`CartContext`); adding to cart from ProductDetail updates the tab and the Cart badge.

---

### Live tab (`app/buyer/(tabs)/live.tsx`)

**Purpose:** Placeholder for live shopping. Shows a vertical list of mock “live” sessions (seller name, title, thumbnail, viewer count, LIVE badge). Tapping a card does not navigate yet. Uses `ThemeContext` for card/background colors.

---

### Profile tab (`app/buyer/(tabs)/profile.tsx`)

**Purpose:** User block and shortcuts to Wallet, Orders, Notifications.

**Flow:**

- Top: avatar + “Guest User” / “Sign in to sync your account” (UI only; no auth display logic).
- Menu items:
  - **Wallet** → `router.push('/buyer/Wallet')`
  - **My Orders** → `router.push('/buyer/Orders')`
  - **Notifications** → `router.push('/buyer/Notifications')`

---

### Product detail (`app/buyer/ProductDetail.tsx`)

**Purpose:** Single product view, add to cart, add/remove from wishlist.

**Data:** `useLocalSearchParams().id`, `useSellerProducts().getProductById(id)`, `useCart().addToCart`, `useWishlist().toggleWishlist`, `isInWishlist`. Reviews from `getReviewsForProduct(product.id)` (local data).

**Flow:**

- If `getProductById(id)` is null → “Product not found” + back.
- Otherwise: image (with discount badge if applicable), **wishlist heart** (top-right; toggles wishlist, icon reflects `isInWishlist(product.id)`), price, name, sold count, rating, shop name, quantity selector, **Add to Cart** (adds with selected quantity, shows alert with “Continue Shopping” / “View Cart”). Reviews list below.

Navigation: back via header; “View Cart” in alert goes to `router.replace('/buyer/cart')`.

---

### Checkout (`app/buyer/Checkout.tsx`)

**Purpose:** Confirm order and pay with wallet balance.

**Data:** `useCart()` (items, totalPrice, clearCart), `useWallet()` (balance, placeOrder), `useAuth()` (user.id for order), `useNotifications()` (addNotification).

**Flow:**

1. Renders **order summary** (each cart line + subtotal).
2. Shows **Your balance** (wallet) and **Total**.
3. If `totalPrice > balance` → shows “Insufficient balance. Top up in Wallet.” and **Place order** is disabled.
4. **Place order:**  
   - If balance &lt; total: alert and return.  
   - Else: `placeOrder({ userId, items, total })` (creates order, deducts balance, records transaction), `addNotification(...)` for “Order placed”, `clearCart()`, then `router.replace('/buyer/OrderConfirmation', { orderId })`.

Orders and balance come from `WalletContext` (persisted); cart is cleared so the Cart tab and badge reset.

---

### Order confirmation (`app/buyer/OrderConfirmation.tsx`)

**Purpose:** Success screen after placing an order.

**Data:** `useLocalSearchParams().orderId`, `useWallet().getOrderById(orderId)`.

**Flow:** If no order found → “Order not found” + “Back to Home” (replace to `/buyer`). Else shows success icon, “Order placed!”, order #, tracking (if any), total, status. Buttons: “Continue shopping” (replace `/buyer`) and “View my orders” (replace `/buyer/Orders`).

---

### Orders (`app/buyer/Orders.tsx`)

**Purpose:** List all orders for the user.

**Data:** `useWallet().orders` (array of orders with id, status, items, total, createdAt, trackingId, etc.).

**Flow:** FlatList of order cards (order #, status label, tracking, date, first 2 item lines + “+N more”, total). Empty state: “No orders yet.” Orders are read-only here; status comes from `WalletContext`.

---

### Notifications (`app/buyer/Notifications.tsx`)

**Purpose:** List and mark notifications as read.

**Data:** `useNotifications()` – notifications list, unreadCount, markRead(id), markAllRead().

**Flow:** “Mark all as read” if there are unread items. FlatList of notification cards (title, body, date); tap card → markRead. Unread styling (e.g. orange left border). Empty: “No notifications.”

---

### Wallet (`app/buyer/Wallet.tsx`)

**Purpose:** Show balance, top-up, recent transactions, and quick link to orders.

**Data:** `useWallet()` – balance, transactions, orders, topUp(amount).

**Flow:** Balance card with “Top Up” and “Orders”. Top Up opens an alert with preset amounts (e.g. GH₵100, 500, 1000) and calls `topUp(amount)`. Stats row (e.g. Pending, Orders count, Coupons). “Recent Transactions” list (payment vs top-up/refund); link to Orders. Wallet state is persisted (e.g. AsyncStorage) in `WalletContext`.

---

### QR scanner (`app/buyer/QRScanner.tsx`)

**Purpose:** Scan a QR code to open a product or show link/content.

**Data:** `useSellerProducts().getProductById`, camera permissions.

**Flow:** On scan: if payload looks like a product ID (e.g. `prod_xxx` or `...?id=prod_xxx`), resolve product; if found → `router.replace(ProductDetail, { id })`. If payload is HTTP(S) URL → alert with link. Otherwise alert with raw content. Prevents double-handling with a `scanned` flag until user can scan again.

---

### Contexts used by the buyer flow

| Context | Role |
|--------|------|
| **SellerProductsContext** | Source of product list and `getProductById` (seller-added + mock). |
| **CartContext** | Cart items, add/remove/update quantity, total price/items, clear (e.g. after order). |
| **WishlistContext** | Wishlist list, add/remove/toggle, isInWishlist. |
| **WalletContext** | Balance, top-up, transactions, orders, placeOrder, getOrderById; persisted. |
| **AuthContext** | Current user (e.g. id for order). |
| **NotificationsContext** | Notifications list, add, mark read, mark all read. |
| **ThemeContext** | Light/dark theme for Home, Wishlist, Live, Profile (and any themed components). |

These are provided at the app root (`app/_layout.tsx`) so all buyer screens can access the same state.

---

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
