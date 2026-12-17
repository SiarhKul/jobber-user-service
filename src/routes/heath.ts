import { health } from '@users/controllers/health';
import express, { Router } from 'express';

const router: Router = express.Router();

export const healthRouter = () => {
  router.use('/user-health', health);

  return router;
};
