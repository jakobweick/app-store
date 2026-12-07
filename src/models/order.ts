/** The plain object shape of an order, as sent to or received from an API. */
export interface OrderData {
  id?: string;
  product: string;
  price: number;
  serial?: string;
  name: string;
  email: string;
  country: string;
  cardNumber: string;
  cardExpirationDate: string;
  /** JSON has no date type, so APIs send an ISO 8601 string. */
  date?: Date | string;
}

export type OrderErrors = Partial<Record<keyof OrderData, string>>;

const REQUIRED_FIELDS = [
  "product",
  "name",
  "email",
  "country",
  "cardNumber",
  "cardExpirationDate",
] as const;

const MAX_LENGTHS = {
  name: 60,
  cardNumber: 16,
  cardExpirationDate: 5,
} as const;

export class Order {
  id?: string;
  product: string;
  price: number;
  serial?: string;
  name: string;
  email: string;
  country: string;
  cardNumber: string;
  cardExpirationDate: string;
  date: Date;

  constructor(data: OrderData) {
    this.id = data.id;
    this.product = data.product;
    this.price = data.price;
    this.serial = data.serial;
    this.name = data.name;
    this.email = data.email;
    this.country = data.country;
    this.cardNumber = data.cardNumber;
    this.cardExpirationDate = data.cardExpirationDate;
    this.date = data.date ? new Date(data.date) : new Date();
  }

  /** Returns one message per invalid field; an empty object means valid. */
  validate(): OrderErrors {
    const errors: OrderErrors = {};

    for (const field of REQUIRED_FIELDS) {
      if (!this[field]?.trim()) {
        errors[field] = `${field} is required`;
      }
    }

    for (const [field, max] of Object.entries(MAX_LENGTHS)) {
      const key = field as keyof typeof MAX_LENGTHS;
      if (this[key]?.length > max) {
        errors[key] = `${key} must be at most ${max} characters`;
      }
    }

    return errors;
  }
}
