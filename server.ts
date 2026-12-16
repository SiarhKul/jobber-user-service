import { CustomError, IAuthPayload, IErrorResponse, winstonLogger } from '@SiarhKul/jobber-shared';
import { Application, json, NextFunction, Request, Response, urlencoded } from 'express';
import { verify } from 'jsonwebtoken';
import hpp from 'hpp';
import helmet from 'helmet';
import cors from 'cors';
import { Logger } from 'winston';
import compression from 'compression';

import { checkConnection, createIndex } from './elasticsearch';

import http from 'http';
import { Channel } from 'amqplib';
import { config } from './src/config';
import { appRoutes } from './src/routes';
import { createConnection } from '@users/queues/connection';
import {
  consumeBuyerDirectMessage,
  consumeReviewFanoutMessage,
  consumeSeedGigDirectMessages,
  consumeSellerDirectMessage
} from '@users/queues/user.consumer';

const SERVER_PORT = 4003;

const log: Logger = winstonLogger(config.ELASTIC_SEARCH_URL, 'userServer', 'debug');

// export let userChannel: Channel;

export function start(app: Application): void {
  securityMiddleware(app);
  standardMiddleware(app);
  routesMiddleware(app);

  startElasticSearch();

  userErrorHandler(app);

  startServer(app);
  startQueues();
}

function securityMiddleware(app: Application): void {
  app.set('trust proxy', 1);
  app.use(hpp());
  app.use(helmet());
  app.use(
    cors({
      origin: config.API_GATEWAY_URL,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
    })
  );
  app.use((req: Request, _: Response, next: NextFunction) => {
    if (req.headers.authorization) {
      const token = req.headers.authorization.split(' ')[1];
      const payload: IAuthPayload = verify(token, config.JWT_TOKEN!) as IAuthPayload;
      req.currentUser = payload;
    }
    next();
  });
}

function standardMiddleware(app: Application): void {
  app.disable('x-powered-by');
  app.use(compression());
  app.use(json({ limit: '200mb' }));
  app.use(urlencoded({ extended: true, limit: '200mb' }));
}

function routesMiddleware(app: Application): void {
  appRoutes(app);
}

function startElasticSearch(): void {
  checkConnection();
  createIndex('gigs'); //why is it here?

  log.info('Gateway server initialized Elasticsearch integration');
}

function userErrorHandler(app: Application): void {
  app.use((error: IErrorResponse, _: Request, res: Response, next: NextFunction) => {
    log.log('error', `AuthenticationService ${error.comingFrom}:`, error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json(error.serializeErrors());
      return;
    }
    next(error);
  });
}

function startServer(app: Application): void {
  try {
    const httpServer: http.Server = new http.Server(app);

    log.info(`Authentication server has started with process id ${process.pid}`);

    httpServer.listen(SERVER_PORT, () => {
      log.info(`Authentication server running on port ${SERVER_PORT}`);
    });
  } catch (error) {
    log.log('error', 'AuthService startServer() method error:', error);
  }
}

async function startQueues() {
  const userChannel = (await createConnection()) as Channel;
  await consumeBuyerDirectMessage(userChannel);
  await consumeSellerDirectMessage(userChannel);
  await consumeReviewFanoutMessage(userChannel);
  await consumeSeedGigDirectMessages(userChannel);
}
