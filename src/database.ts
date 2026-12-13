import { Logger } from 'winston';
import { config } from './config';
import mongoose from 'mongoose';
import { winstonLogger } from '@SiarhKul/jobber-shared';

const log: Logger = winstonLogger('${config.ELASTIC_SEARCH_URL}', 'usersDatabaseServer', 'debug');

const databaseConnection = async (): Promise<void> => {
  try {
    await mongoose.connect(`${config.DATABASE_URL}`);
    log.info('Users service successfully connected to database.');
  } catch (error) {
    log.log('error', 'usersService databaseConnection() method error:', error);
  }
};

export { databaseConnection };
