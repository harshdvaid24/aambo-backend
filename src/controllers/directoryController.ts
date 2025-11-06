import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import User from '../models/User';

export const getSurnames = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { search } = req.query;
    
    const matchStage: any = {};
    if (search) {
      matchStage.surname = { $regex: search, $options: 'i' };
    }

    const surnames = await User.aggregate([
      { $match: matchStage },
      { $group: { _id: '$surname', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, surname: '$_id', count: 1 } },
    ]);

    const surnameList = surnames.map((s) => s.surname).sort();

    res.json({
      success: true,
      data: {
        surnames: surnameList,
        pagination: {
          page: 1,
          limit: surnameList.length,
          total: surnameList.length,
        },
      },
    });
  } catch (error) {
    console.error('Get surnames error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch surnames',
    });
  }
};

export const getPeopleBySurname = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { surname } = req.params;
    const { city, page = 1, limit = 20 } = req.query;

    const query: any = { surname };
    if (city) {
      query.city = city;
    }

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const people = await User.find(query)
      .select('firstName lastName city age occupation email phoneNumber')
      .skip(skip)
      .limit(limitNum)
      .lean();

    const total = await User.countDocuments(query);

    const transformedPeople = people.map((p, idx) => ({
      id: p._id.toString(),
      firstName: p.firstName,
      lastName: p.lastName,
      city: p.city,
      age: p.age,
      occupation: p.occupation,
      email: p.email,
      phone: p.phoneNumber,
    }));

    res.json({
      success: true,
      data: {
        surname,
        people: transformedPeople,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    console.error('Get people by surname error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch people',
    });
  }
};
