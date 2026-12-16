import { winstonLogger } from '@SiarhKul/jobber-shared';
import client, { Channel, ChannelModel } from 'amqplib';
import { Logger } from 'winston';

import { config } from '../config';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'userQueueConnection', 'debug');

async function createConnection(): Promise<Channel | undefined> {
  try {
    const connection: ChannelModel = await client.connect(`${config.RABBITMQ_ENDPOINT}`);
    const channel: Channel = await connection.createChannel();

    log.info(`User server connected to ${config.RABBITMQ_ENDPOINT}`);

    closeConnection(channel, connection);

    return channel;
  } catch (error) {
    log.log('error', 'UserService createConnection() error', error);

    return undefined;
  }
}

function closeConnection(channel: Channel, connection: ChannelModel): void {
  process.once('SIGINT', async () => {
    try {
      await channel.close();
      await connection.close();
    } catch (error) {
      log.log('error', 'UserService closeConnection() error', error);
    }
  });
}

export { createConnection };
