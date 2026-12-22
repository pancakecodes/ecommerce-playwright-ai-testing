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

function readSessionId(req: Request): string | undefined {
  return req.headers.cookie?.match(/(?:^|;\s*)sid=([^;]+)/)?.[1];
}

function saveSession(res: Response, session: Session): void {
  const id = randomUUID();
  sessions.set(id, session);
  if (sessions.size > MAX_SESSIONS) sessions.delete(sessions.keys().next().value!);
  res.cookie(COOKIE, id, { httpOnly: true, sameSite: 'lax' });
}

export function sessionMiddleware(req: Request, res: Response, next: NextFunction): void {
  const id = readSessionId(req);
  let session = id ? sessions.get(id) : undefined;
  if (!session) {
    session = { cart: new Map(), orders: [] };
    saveSession(res, session);
  }
  res.locals.session = session;
  next();
}

/** Forgets everything about the visit, including past orders and their addresses. */
export function endSession(req: Request, res: Response): void {
  const id = readSessionId(req);
  if (id) sessions.delete(id);
  res.clearCookie(COOKIE);
}

/** Called on login, so an ID that someone else planted or saw before stops working. */
export function renewSessionId(req: Request, res: Response): void {
  const oldId = readSessionId(req);
  if (oldId) sessions.delete(oldId);
  saveSession(res, res.locals.session);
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
