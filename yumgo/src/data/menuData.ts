// import { FoodItem } from '../types';

// export const MENU_ITEMS: FoodItem[] = [
//   // BREAKFAST (exact match to screenshot)
//   {
//     id: 'b1',
//     name: 'Pancake',
//     category: 'breakfast',
//     prepTime: '10 min',
//     description: 'Start your day right with our fluffy pancakes, served fresh every morning',
//     price: 2.00,
//     image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=600&q=80',
//     calories: 380,
//     dietary: ['Vegetarian'],
//     isPopular: true,
//     options: [
//       { name: 'Extra Maple Syrup', price: 0.50 },
//       { name: 'Fresh Berries', price: 1.00 },
//       { name: 'Whipped Cream', price: 0.50 },
//     ]
//   },
//   // ... (rest of items unchanged, still commented)
// ];

import { FoodItem } from '../types';

export const MENU_ITEMS: FoodItem[] = [
  // BREAKFAST (exact match to screenshot)
  {
    id: 'b1',
    name: 'Pancake',
    category: 'breakfast',
    prepTime: '10 min',
    description: 'Start your day right with our fluffy pancakes, served fresh every morning',
    price: 2.00,
    image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=600&q=80',
    calories: 380,
    dietary: ['Vegetarian'],
    isPopular: true,
    options: [
      { name: 'Extra Maple Syrup', price: 0.50 },
      { name: 'Fresh Berries', price: 1.00 },
      { name: 'Whipped Cream', price: 0.50 },
    ]
  },
  // ... (you may include other items similarly or keep them commented as placeholders)
];

export const CATEGORIES = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'dessert', label: 'Dessert & juice' },
  { id: 'coffee', label: 'Coffee' },
] as const;
