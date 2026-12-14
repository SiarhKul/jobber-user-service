import mongoose from 'mongoose';
import { sellerModel } from '../models/seller.schema';
import { ISellerDocument } from '@SiarhKul/jobber-shared';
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
