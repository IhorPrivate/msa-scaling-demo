import { http, toServed } from './http';
import type { Cart, Served } from '../types';

export async function fetchCart(cartId: string): Promise<Served<Cart>> {
  const response = await http.get<Cart>(`/api/cart/carts/${cartId}`);
  return toServed(response);
}

export async function addCartItem(cartId: string, productId: number, quantity: number): Promise<Served<Cart>> {
  const response = await http.post<Cart>(`/api/cart/carts/${cartId}/items`, { productId, quantity });
  return toServed(response);
}

export async function removeCartItem(cartId: string, productId: number): Promise<Served<Cart>> {
  const response = await http.delete<Cart>(`/api/cart/carts/${cartId}/items/${productId}`);
  return toServed(response);
}

export async function deleteCart(cartId: string): Promise<void> {
  await http.delete(`/api/cart/carts/${cartId}`);
}
