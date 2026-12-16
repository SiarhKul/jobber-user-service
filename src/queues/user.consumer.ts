import { Channel, ConsumeMessage, Replies } from 'amqplib';
import { Logger } from 'winston';
import { createConnection } from '@users/queues/connection';
import { publishDirectMessage } from '@users/queues/user.producer';
import { createBuyer, updateBuyerPurchasedGigsProp } from '@users/services/buyer.service';
import {
  getRandomSellers,
  updateSellerCancelledJobsProp,
  updateSellerCompletedJobsProp,
  updateSellerOngoingJobs,
  updateSellerReview,
  updateTotalGigsCount
} from '@users/services/seller.service';
import { winstonLogger, IBuyerDocument, ISellerDocument } from '@SiarhKul/jobber-shared';

import { config } from '../config';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'usersServiceConsumer', 'debug');

export const consumeBuyerDirectMessage = async (channel: Channel): Promise<void> => {
  try {
    if (!channel) {
      channel = (await createConnection()) as Channel;
    }

    const exchangeName = 'jobber-buyer-update';
    const routingKey = 'user-buyer';
    const queueName = 'user-buyer-queue';

    await channel.assertExchange(exchangeName, 'direct');

    const jobberQueue: Replies.AssertQueue = await channel.assertQueue(queueName, {
      durable: true,
      autoDelete: false
    });

    await channel.bindQueue(jobberQueue.queue, exchangeName, routingKey);

    channel.consume(jobberQueue.queue, async (msg: ConsumeMessage | null) => {
      if (!msg) return;

      try {
        const { type } = JSON.parse(msg.content.toString());

        if (type === 'auth') {
          const { username, email, profilePicture, country, createdAt } = JSON.parse(
            msg.content.toString()
          );

          const buyer: IBuyerDocument = {
            username,
            email,
            profilePicture,
            country,
            purchasedGigs: [],
            createdAt
          };

          await createBuyer(buyer);
        } else {
          const { buyerId, purchasedGigs } = JSON.parse(msg!.content.toString());
          await updateBuyerPurchasedGigsProp(buyerId, purchasedGigs, type);
        }
        channel.ack(msg);
      } catch (error) {
        log.log('error', 'UsersService UserConsumer failed to process buyer message:', error);
        channel.nack(msg, false, false);
      }
    });
  } catch (error) {
    log.log('error', 'UsersService UserConsumer consumeBuyerDirectMessage() method error:', error);
  }
};

export const consumeSellerDirectMessage = async (channel: Channel): Promise<void> => {
  try {
    if (!channel) {
      channel = (await createConnection()) as Channel;
    }

    const exchangeName = 'jobber-seller-update';
    const routingKey = 'user-seller';
    const queueName = 'user-seller-queue';

    await channel.assertExchange(exchangeName, 'direct');

    const jobberQueue: Replies.AssertQueue = await channel.assertQueue(queueName, {
      durable: true,
      autoDelete: false
    });

    await channel.bindQueue(jobberQueue.queue, exchangeName, routingKey);

    channel.consume(jobberQueue.queue, async (msg: ConsumeMessage | null) => {
      if (!msg) return;

      try {
        const {
          type,
          sellerId,
          ongoingJobs,
          completedJobs,
          totalEarnings,
          recentDelivery,
          gigSellerId,
          count
        } = JSON.parse(msg.content.toString());

        if (type === 'create-order') {
          await updateSellerOngoingJobs(sellerId, ongoingJobs);
        } else if (type === 'approve-order') {
          await updateSellerCompletedJobsProp({
            sellerId,
            ongoingJobs,
            completedJobs,
            totalEarnings,
            recentDelivery
          });
        } else if (type === 'update-gig-count') {
          await updateTotalGigsCount(gigSellerId, count);
        } else if (type === 'cancel-order') {
          await updateSellerCancelledJobsProp(sellerId);
        }

        channel.ack(msg);
      } catch (error) {
        log.log('error', 'UsersService UserConsumer failed to process seller message:', error);
        channel.nack(msg, false, false);
      }
    });
  } catch (error) {
    log.log('error', 'UsersService UserConsumer consumeBuyerDirectMessage() method error:', error);
  }
};

export const consumeReviewFanoutMessage = async (channel: Channel): Promise<void> => {
  try {
    if (!channel) {
      channel = (await createConnection()) as Channel;
    }

    const exchangeName = 'jobber-review';
    const queueName = 'seller-seller-queue';

    await channel.assertExchange(exchangeName, 'fanout');

    const jobberQueue: Replies.AssertQueue = await channel.assertQueue(queueName, {
      durable: true,
      autoDelete: false
    });

    await channel.bindQueue(jobberQueue.queue, exchangeName, '');

    channel.consume(jobberQueue.queue, async (msg: ConsumeMessage | null) => {
      if (!msg) return;

      try {
        const { type } = JSON.parse(msg.content.toString());

        if (type === 'buyer-review') {
          await updateSellerReview(JSON.parse(msg.content.toString()));

          await publishDirectMessage(
            channel,
            'jobber-update-gig',
            'update-gig',
            JSON.stringify({ type: 'updateGig', gigReview: msg.content.toString() }),
            'Message sent to gig service.'
          );
        }

        channel.ack(msg);
      } catch (error) {
        log.log('error', 'UsersService UserConsumer failed to process seller message:', error);
        channel.nack(msg, false, false);
      }
    });
  } catch (error) {
    log.log('error', 'UsersService UserConsumer consumeReviewFanoutMessage() method error:', error);
  }
};

export const consumeSeedGigDirectMessages = async (channel: Channel): Promise<void> => {
  try {
    if (!channel) {
      channel = (await createConnection()) as Channel;
    }

    const exchangeName = 'jobber-review';
    const routingKey = 'get-sellers';
    const queueName = 'user-gig-queue';

    await channel.assertExchange(exchangeName, 'direct');

    const jobberQueue: Replies.AssertQueue = await channel.assertQueue(queueName, {
      durable: true,
      autoDelete: false
    });

    await channel.bindQueue(jobberQueue.queue, exchangeName, routingKey);

    channel.consume(jobberQueue.queue, async (msg: ConsumeMessage | null) => {
      if (!msg) return;

      try {
        const { type } = JSON.parse(msg.content.toString());

        if (type === 'getSellers') {
          const { count } = JSON.parse(msg.content.toString());
          const sellers: ISellerDocument[] = await getRandomSellers(parseInt(content, 10));
          await publishDirectMessage(
            channel,
            'jobber-seed-gig',
            'receive-sellers',
            JSON.stringify({ type: 'receiveSellers', sellers, count }),
            'Message sent to gig service.'
          );
        }

        channel.ack(msg);
      } catch (error) {
        log.log('error', 'UsersService UserConsumer failed to process seller message:', error);
        channel.nack(msg, false, false);
      }
    });
  } catch (error) {
    log.log('error', 'UsersService UserConsumer consumeReviewFanoutMessage() method error:', error);
  }
};
