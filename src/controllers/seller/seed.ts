import { faker } from '@faker-js/faker';
import {
  BadRequestError,
  IBuyerDocument,
  IEducation,
  IExperience,
  ISellerDocument
} from '@SiarhKul/jobber-shared';
import { getRandomBuyers } from '@users/services/buyer.service';
import { getSellerByEmail, createSeller } from '@users/services/seller.service';
import { Request, Response } from 'express';
import { floor, random } from 'lodash';
import { v4 as uuidv4 } from 'uuid';

export const seedSeller = async (req: Request, res: Response): Promise<void> => {
  const { count } = req.params;
  const buyers: IBuyerDocument[] = await getRandomBuyers(parseInt(count, 10));

  for (let i = 0; i < buyers.length; i++) {
    const buyer: IBuyerDocument = buyers[i];
    const checkIfSellerExists: ISellerDocument | null = await getSellerByEmail(`${buyer.email}`);

    if (checkIfSellerExists) {
      throw new BadRequestError('Seller already exist.', 'SellerSeeder() method error');
    }

    const basicDescription: string = faker.commerce.productDescription();
    const skills: string[] = [
      'Programming',
      'Web development',
      'Mobile development',
      'Proof reading',
      'UI/UX',
      'Data Science',
      'Cybersecurity',
      'DevOps'
    ];

    const sellerDocument: ISellerDocument = {
      fullName: faker.person.fullName(),
      username: buyer.username,
      email: buyer.email,
      profilePublicUrl: uuidv4(),
      profilePicture: buyer.profilePicture,
      description: basicDescription,
      oneliner: faker.word.words({ count: { min: 5, max: 10 } }),
      country: faker.location.country(),
      languages: [
        { language: 'English', level: 'Native' },
        { language: 'Spanish', level: 'Basic' },
        { language: 'German', level: 'Conversational' }
      ],
      skills: faker.helpers.arrayElements(skills, random(1, 4)),
      ratingsCount: 0,
      ratingSum: 0,
      ratingCategories: {
        five: { value: 0, count: 0 },
        four: { value: 0, count: 0 },
        three: { value: 0, count: 0 },
        two: { value: 0, count: 0 },
        one: { value: 0, count: 0 }
      },
      responseTime: random(1, 10),
      experience: randomExperiences(random(1, 4)),
      education: randomEducation(random(1, 4)),
      recentDelivery: faker.date.recent(),
      socialLinks: randomSocialLinks(),
      certificates: randomCertificates(random(1, 4))
    };

    await createSeller(sellerDocument);
  }

  res.status(200).json({ message: `${count} sellers created successfully` });
};

const randomExperiences = (count: number): IExperience[] => {
  const result: IExperience[] = [];

  for (let i = 0; i < count; i++) {
    const randomStartYear = [2020, 2021, 2022, 2023, 2024, 2025];
    const randomEndYear = ['Present', '2024', '2025', '2026', '2027'];
    const endYear = randomEndYear[floor(random(0, randomEndYear.length - 1))];

    const experience: IExperience = {
      company: faker.company.name(),
      title: faker.person.jobTitle(),
      startDate: `${faker.date.month()} ${randomStartYear[floor(random(0, randomStartYear.length - 1))]}`,
      endDate: endYear === 'Present' ? 'Present' : `${faker.date.month()} ${endYear}`,
      description: faker.commerce.productDescription().slice(0, 100),
      currentlyWorkingHere: endYear === 'Present'
    };

    result.push(experience);
  }

  return result;
};

const randomEducation = (count: number): IEducation[] => {
  const result: IEducation[] = [];

  for (let i = 0; i < count; i++) {
    const randomYear = [2020, 2021, 2022, 2023, 2024, 2025];
    const education: IEducation = {
      country: faker.location.country(),
      university: faker.person.jobTitle(),
      title: faker.person.jobTitle(),
      major: `${faker.person.jobArea()} ${faker.person.jobDescriptor()}`,
      year: `${randomYear[floor(random(0, randomYear.length - 1))]}`
    };

    result.push(education);
  }

  return result;
};

const randomSocialLinks = (): string[] => {
  return [
    'https://twitter.com',
    'https://facebook.com',
    'https://instagram.com',
    'https://youtube.com',
    'https://linkedin.com'
  ];
};

const randomCertificates = (count: number) => {
  const result = [];

  for (let i = 0; i < count; i++) {
    result.push({
      name: faker.helpers.arrayElement([
        'Flutter App Developer',
        'Android App Developer',
        'Frontend Developer',
        'Full Stack Developer',
        'Cloud Practitioner'
      ]),
      from: faker.helpers.arrayElement(['Flutter Academy', '2019', 'Google', 'Meta', 'AWS']),
      year: `${floor(random(2018, 2025))}`
    });
  }

  return result;
};
