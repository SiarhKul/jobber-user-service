import mongoose from 'mongoose';
import { sellerModel } from '../models/seller.schema';
import { ISellerDocument, IOrderMessage, IReviewMessageDetails } from '@SiarhKul/jobber-shared';
import { updateBuyerIsSellerProp } from './buyer.service';

export const getSellerById = async (sellerId: string): Promise<ISellerDocument | null> => {
  const seller: ISellerDocument | null = await sellerModel.findOne({
    _id: new mongoose.Types.ObjectId(sellerId)
  });

  return seller;
};

export const getSellerByUsername = async (username: string): Promise<ISellerDocument | null> => {
  const seller: ISellerDocument | null = (await sellerModel
    .findOne({ username })
    .exec()) as ISellerDocument;

  return seller;
};

export const getSellerByEmail = async (email: string): Promise<ISellerDocument | null> => {
  const seller: ISellerDocument | null = (await sellerModel
    .findOne({ email })
    .exec()) as ISellerDocument;

  return seller;
};

export const getRandomSellers = async (count: number): Promise<ISellerDocument[]> => {
  const sellers: ISellerDocument[] = await sellerModel.aggregate([{ $sample: { size: count } }]);

  return sellers;
};

export const createSeller = async (sellerData: ISellerDocument): Promise<ISellerDocument> => {
  const createdSeller: ISellerDocument = await sellerModel.create(sellerData);

  await updateBuyerIsSellerProp(`${createdSeller.email}`);

  return createdSeller;
};

export const updateSeller = async (
  sellerId: string,
  sellerData: ISellerDocument
): Promise<ISellerDocument> => {
  const updatedSeller: ISellerDocument = (await sellerModel
    .findOneAndUpdate(
      { _id: sellerId },
      {
        $set: {
          profilePublicId: sellerData.profilePublicId,
          fullName: sellerData.fullName,
          profilePicture: sellerData.profilePicture,
          description: sellerData.description,
          country: sellerData.country,
          skills: sellerData.skills,
          oneliner: sellerData.oneliner,
          languages: sellerData.languages,
          responseTime: sellerData.responseTime,
          experience: sellerData.experience,
          education: sellerData.education,
          socialLinks: sellerData.socialLinks,
          certificates: sellerData.certificates
        }
      },
      { new: true }
    )
    .exec()) as ISellerDocument;

  return updatedSeller;
};

export const updateTotalGigsCount = async (sellerId: string, count: number): Promise<void> => {
  await sellerModel.updateOne({ _id: sellerId }, { $inc: { totalGigs: count } }).exec();
};

export const updateSellerCancelledJobsProp = async (sellerId: string): Promise<void> => {
  await sellerModel.updateOne({ _id: sellerId }, { $inc: { ongoingJobs: -1, cancelledJobs: 1 } }).exec();
};

export const updateSellerOngoingJobs = async (
  sellerId: string,
  ongoingJobs: number
): Promise<void> => {
  await sellerModel.updateOne({ _id: sellerId }, { $inc: { ongoingJobs } }).exec();
};

export const updateSellerCompletedJobsProp = async (data: IOrderMessage): Promise<void> => {
  const { sellerId, ongoingJobs, completedJobs, totalEarnings, recentDelivery } = data;

  await sellerModel
    .updateOne(
      { _id: sellerId },
      {
        $inc: {
          ongoingJobs,
          completedJobs,
          totalEarnings
        },
        $set: { recentDelivery: new Date(recentDelivery!) }
      }
    )
    .exec();
};

export const updateSellerReview = async (data: IReviewMessageDetails): Promise<void> => {
  const ratingTypes: { [key: number]: string } = {
    1: 'one',
    2: 'two',
    3: 'three',
    4: 'four',
    5: 'five'
  };

  const ratingKey: string = ratingTypes[data.rating!];

  await sellerModel
    .updateOne(
      { _id: data.sellerId },
      {
        $inc: {
          ratingsCount: 1,
          ratingSum: data.rating,
          [`ratingCategories.${ratingKey}.count`]: 1,
          [`ratingCategories.${ratingKey}.value`]: data.rating
        }
      }
    )
    .exec();
};
