import { databaseConnection } from '@users/database';
import { config } from '@users/config';
import { start } from 'server';
import express, { Express } from 'express';

const initialize = (): void => {
  config.cloudinaryConfig();
  databaseConnection();

  const app: Express = express();

  start(app);
};

initialize();
