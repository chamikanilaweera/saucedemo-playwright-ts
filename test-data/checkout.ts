export interface CustomerInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export const VALID_CUSTOMER: CustomerInfo = {
  firstName: 'Alex',
  lastName: 'Morgan',
  postalCode: '94105',
};

export interface CheckoutValidationCase {
  caseName: string;
  customer: CustomerInfo;
  expectedError: string;
}

export const CHECKOUT_VALIDATION_CASES: CheckoutValidationCase[] = [
  {
    caseName: 'missing first name',
    customer: { firstName: '', lastName: 'Morgan', postalCode: '94105' },
    expectedError: 'Error: First Name is required',
  },
  {
    caseName: 'missing last name',
    customer: { firstName: 'Alex', lastName: '', postalCode: '94105' },
    expectedError: 'Error: Last Name is required',
  },
  {
    caseName: 'missing postal code',
    customer: { firstName: 'Alex', lastName: 'Morgan', postalCode: '' },
    expectedError: 'Error: Postal Code is required',
  },
];

export const ORDER_CONFIRMATION = {
  header: 'Thank you for your order!',
  message: 'Your order has been dispatched, and will arrive just as fast as the pony can get there!',
} as const;

export const TAX_RATE = 0.08;
