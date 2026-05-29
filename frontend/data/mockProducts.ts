export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  soldCount: number;
  rating?: number;
  shopName?: string;
}

export const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Wireless Bluetooth Earbuds Pro',
    price: 89.99,
    originalPrice: 129.99,
    image: 'https://picsum.photos/seed/p1/400/400',
    soldCount: 12580,
    rating: 4.8,
    shopName: 'Tech Gadget Store',
  },
  {
    id: '2',
    name: 'Portable Power Bank 20000mAh',
    price: 45.00,
    originalPrice: 69.00,
    image: 'https://picsum.photos/seed/p2/400/400',
    soldCount: 8920,
    rating: 4.6,
    shopName: 'Power Solutions',
  },
  {
    id: '3',
    name: 'Smart Watch Fitness Tracker',
    price: 159.00,
    originalPrice: 199.00,
    image: 'https://picsum.photos/seed/p3/400/400',
    soldCount: 23400,
    rating: 4.9,
    shopName: 'Wearable Tech',
  },
  {
    id: '4',
    name: 'USB-C Fast Charging Cable 3-Pack',
    price: 12.99,
    originalPrice: 19.99,
    image: 'https://picsum.photos/seed/p4/400/400',
    soldCount: 56700,
    rating: 4.5,
    shopName: 'Cable World',
  },
  {
    id: '5',
    name: 'Mini Projector 1080P Portable',
    price: 199.00,
    originalPrice: 299.00,
    image: 'https://picsum.photos/seed/p5/400/400',
    soldCount: 3200,
    rating: 4.7,
    shopName: 'Home Cinema',
  },
  {
    id: '6',
    name: 'Noise Cancelling Headphones',
    price: 129.00,
    originalPrice: 179.00,
    image: 'https://picsum.photos/seed/p6/400/400',
    soldCount: 15600,
    rating: 4.8,
    shopName: 'Audio Pro',
  },
];
