import { verifyGatewayRequest } from '@SiarhKul/jobber-shared';
import { Application } from 'express';

import { buyerRoutes } from './routes/buyer';
import { healthRouter } from './routes/heath';

const BUYER_BASE_PATH = '/api/v1/buyer';
const SELLER_BASE_PATH = '/api/v1/seller';

export const appRoutes = (app: Application): void => {
  app.use(`${BUYER_BASE_PATH}`, verifyGatewayRequest, buyerRoutes());
  app.use(`${BUYER_BASE_PATH}`, verifyGatewayRequest, healthRouter());
  app.use(`${SELLER_BASE_PATH}`, verifyGatewayRequest, () => console.log('seller routes'));
};
