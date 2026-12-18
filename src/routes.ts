import { verifyGatewayRequest } from '@SiarhKul/jobber-shared';
import { Application } from 'express';

import { buyerRoutes } from './routes/buyer';
import { healthRouter } from './routes/heath';
import { sellerRoute } from './routes/seller';

const BUYER_BASE_PATH = '/api/v1/buyer';
const SELLER_BASE_PATH = '/api/v1/seller';

export const appRoutes = (app: Application): void => {
  app.use('', verifyGatewayRequest, healthRouter());
  app.use(`${BUYER_BASE_PATH}`, verifyGatewayRequest, buyerRoutes());
  app.use(`${SELLER_BASE_PATH}`, verifyGatewayRequest, sellerRoute());
};
