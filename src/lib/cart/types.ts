export type CartLocalItem = {
  variantId: string;
  quantity: number;
};

export type CartRequestItem = {
  variantId: string;
  quantity: number;
};

export type ValidatedCartItem = {
  variantId: string;
  productId: string;
  productName: string;
  productSlug: string;
  brandName: string;
  sizeMl: number;
  quantity: number;
  unitPriceCents: number;
  subtotalCents: number;
  image: {
    url: string;
    alt: string;
  };
};

export type RejectedCartItemCode = "unavailable" | "out_of_stock" | "insufficient_stock";

export type RejectedCartItem = {
  variantId: string;
  code: RejectedCartItemCode;
  message: string;
  productName?: string;
  brandName?: string;
  sizeMl?: number;
};

export type CartValidationResult = {
  items: ValidatedCartItem[];
  rejected: RejectedCartItem[];
  totalCents: number;
  itemCount: number;
  currency: "USD";
  canCheckout: boolean;
  whatsappUrl: string | null;
};
