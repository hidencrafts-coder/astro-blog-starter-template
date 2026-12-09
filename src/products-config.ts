// Edit these to control the "Order now" button on every product.
// ORDER_MODE: "whatsapp" | "email" | "link"
export const ORDER_MODE: 'whatsapp' | 'email' | 'link' = 'whatsapp';

export const WHATSAPP_NUMBER = '923000000000'; // country code + number, no + or spaces
export const ORDER_EMAIL = 'you@example.com';
export const PAYMENT_LINK = 'https://example.com/pay'; // used when ORDER_MODE = "link"

export function orderUrl(productName: string, price: number, currency: string) {
  const text = `Hi, I want to order: ${productName} (${price} ${currency}). Please share size options.`;
  if (ORDER_MODE === 'email') {
    return `mailto:${ORDER_EMAIL}?subject=${encodeURIComponent('Order: ' + productName)}&body=${encodeURIComponent(text)}`;
  }
  if (ORDER_MODE === 'link') return PAYMENT_LINK;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
