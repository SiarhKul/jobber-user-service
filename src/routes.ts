import { verifyGatewayRequest } from '@SiarhKul/jobber-shared';
import { Application } from 'express';

const BUYER_BASE_PATH = '/api/v1/buyer';
const SELLER_BASE_PATH = '/api/v1/seller';

export const appRoutes = (app: Application): void => {
  app.use(`${BUYER_BASE_PATH}`, verifyGatewayRequest, (req, res) => console.log('buyer routes'));
  app.use(`${BUYER_BASE_PATH}`, verifyGatewayRequest, () => console.log('buyer routes'));
  app.use(`${SELLER_BASE_PATH}`, verifyGatewayRequest, () => console.log('seller routes'));
};
