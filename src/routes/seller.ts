import { create } from '@users/controllers/seller/create';
import { id, random, username } from '@users/controllers/seller/get';
import { seedSeller } from '@users/controllers/seller/seed';
import { update } from '@users/controllers/seller/update';
import express, { Router } from 'express';

const route: Router = express.Router();

export function sellerRoute() {
  route.get('/:sellerId', id);
  route.get('/username/:username', username);
  route.get('/random/:size', random);
  route.post('/create', create);
  route.put('/:sellerId', update);
  route.put('/seed:count', seedSeller);

  return route;
}
