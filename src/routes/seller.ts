import { create } from '@users/controllers/seller/create';
import { update } from '@users/controllers/seller/update';
import express, { Router } from 'express';

const route: Router = express.Router();

export function sellerRoute() {
  route.post('/create', create);
  route.post('/:sellerId', update);

  return route;
}
