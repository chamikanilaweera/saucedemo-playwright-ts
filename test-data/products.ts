export interface ProductInfo {
  name: string;
  price: number;
  priceText: string;
}

export const PRODUCTS = {
  backpack: {
    name: 'Sauce Labs Backpack',
    price: 29.99,
    priceText: '$29.99',
  },
  bikeLight: {
    name: 'Sauce Labs Bike Light',
    price: 9.99,
    priceText: '$9.99',
  },
  boltTShirt: {
    name: 'Sauce Labs Bolt T-Shirt',
    price: 15.99,
    priceText: '$15.99',
  },
  fleeceJacket: {
    name: 'Sauce Labs Fleece Jacket',
    price: 49.99,
    priceText: '$49.99',
  },
  onesie: {
    name: 'Sauce Labs Onesie',
    price: 7.99,
    priceText: '$7.99',
  },
  redTShirt: {
    name: 'Test.allTheThings() T-Shirt (Red)',
    price: 15.99,
    priceText: '$15.99',
  },
} as const satisfies Record<string, ProductInfo>;

export const TOTAL_PRODUCT_COUNT = Object.keys(PRODUCTS).length;

export type SortOptionValue = 'az' | 'za' | 'lohi' | 'hilo';

export interface SortTestCase {
  label: string;
  value: SortOptionValue;
  sortBy: 'name' | 'price';
  direction: 'asc' | 'desc';
}

export const SORT_TEST_CASES: SortTestCase[] = [
  { label: 'Name (A to Z)', value: 'az', sortBy: 'name', direction: 'asc' },
  { label: 'Name (Z to A)', value: 'za', sortBy: 'name', direction: 'desc' },
  { label: 'Price (low to high)', value: 'lohi', sortBy: 'price', direction: 'asc' },
  { label: 'Price (high to low)', value: 'hilo', sortBy: 'price', direction: 'desc' },
];
