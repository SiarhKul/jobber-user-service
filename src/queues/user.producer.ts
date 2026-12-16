import { winstonLogger } from '@SiarhKul/jobber-shared';
import { config } from '../config';
import { createConnection } from './connection';
import { Channel } from 'amqplib';

const log = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'userServiceProducer', 'debug');

const publishDirectMessage = async (
  channel: Channel,
  exchangeName: string,
  routingKey: string,
  message: string,
  logMessage: string
): Promise<void> => {
  try {
    if (!channel) {
      channel = (await createConnection()) as Channel;
    }
    await channel.assertExchange(exchangeName, 'direct');
    channel.publish(exchangeName, routingKey, Buffer.from(message));
    log.info(logMessage);
  } catch (error) {
    log.log('error', 'UsersService publishDirectMessage() method', error);
  }
};

export { publishDirectMessage };
