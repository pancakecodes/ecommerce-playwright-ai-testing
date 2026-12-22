import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { findProduct, type Product } from './catalog.ts';

export interface OrderLine {
  product: Product;
  quantity: number;
}

export interface Order {
  number: string;
  lines: OrderLine[];
  totalCents: number;
  shipTo: string;
}

export interface Session {
  userName?: string;
  cart: Map<string, number>;
  orders: Order[];
}

declare global {
  namespace Express {
    interface Locals {
      session: Session;
    }
  }
}

const COOKIE = 'sid';
const MAX_SESSIONS = 1000;

// Everything lives in memory and belongs to one browser session, so tests can
// run in parallel without sharing carts, and a restart leaves a clean store.
const sessions = new Map<string, Session>();

export function sessionMiddleware(req: Request, res: Response, next: NextFunction): void {
  const id = req.headers.cookie?.match(/(?:^|;\s*)sid=([^;]+)/)?.[1];
  let session = id ? sessions.get(id) : undefined;
  if (!session) {
    session = { cart: new Map(), orders: [] };
    const newId = randomUUID();
    sessions.set(newId, session);
    if (sessions.size > MAX_SESSIONS) sessions.delete(sessions.keys().next().value!);
    res.cookie(COOKIE, newId, { httpOnly: true, sameSite: 'lax' });
  }
  res.locals.session = session;
  next();
}

export function cartLines(session: Session): OrderLine[] {
  return [...session.cart].flatMap(([id, quantity]) => {
    const product = findProduct(id);
    return product ? [{ product, quantity }] : [];
  });
}

export function totalCents(lines: OrderLine[]): number {
  return lines.reduce((sum, { product, quantity }) => sum + product.priceCents * quantity, 0);
}
