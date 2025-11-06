import { Response } from 'express';
import mongoose from 'mongoose';
import { AuthRequest } from '../middleware/auth';
import FamilyTree from '../models/FamilyTree';
import FamilyMember from '../models/FamilyMember';
import User from '../models/User';

export const getFamilyTree = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { treeId } = req.params;
    
    const tree = await FamilyTree.findById(treeId);
    
    if (!tree) {
      res.status(404).json({
        success: false,
        error: 'Family tree not found',
      });
      return;
    }

    const members = await FamilyMember.find({ familyTreeId: treeId }).lean();

    // Transform to frontend format
    const transformedMembers = members.map((m) => ({
      id: m._id.toString(),
      name: m.name,
      photo: m.photo,
      parentId: m.parentId?.toString(),
      husband: m.gender === 'male' ? false : (m.spouseId?.toString() || false),
      wife: m.gender === 'female' ? false : (m.spouseId?.toString() || false),
      children: m.children.map((c) => c.toString()),
      currentNode: m.currentNode,
      expanded: m.expanded,
    }));

    res.json({
      success: true,
      data: {
        treeId: tree._id,
        name: tree.name,
        surname: tree.surname,
        members: transformedMembers,
      },
    });
  } catch (error) {
    console.error('Get family tree error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch family tree',
    });
  }
};

export const createFamilyTree = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, surname, rootMember } = req.body;
    
    if (!name || !surname || !rootMember) {
      res.status(400).json({
        success: false,
        error: 'name, surname, and rootMember are required',
      });
      return;
    }

    const userId = req.user?.uid;
    const user = await User.findOne({ firebaseUid: userId });

    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      });
      return;
    }

    // Create root member first
    const member = await FamilyMember.create({
      name: rootMember.name,
      gender: rootMember.gender,
      surname: surname,
      dateOfBirth: rootMember.dateOfBirth,
      isAlive: rootMember.isAlive !== undefined ? rootMember.isAlive : true,
      createdBy: user._id,
      familyTreeId: null, // Will update after tree creation
      currentNode: true,
    });

    // Create family tree
    const tree = await FamilyTree.create({
      name,
      surname,
      ownerId: user._id,
      rootMemberId: member._id,
      members: [member._id],
    });

    // Update member with tree ID
    member.familyTreeId = tree._id as mongoose.Types.ObjectId;
    await member.save();

    res.status(201).json({
      success: true,
      data: {
        treeId: tree._id,
        name: tree.name,
        surname: tree.surname,
      },
    });
  } catch (error) {
    console.error('Create family tree error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create family tree',
    });
  }
};

export const addFamilyMember = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { treeId, name, gender, parentId, spouseId, ...otherData } = req.body;

    if (!treeId || !name || !gender) {
      res.status(400).json({
        success: false,
        error: 'treeId, name, and gender are required',
      });
      return;
    }

    const userId = req.user?.uid;
    const user = await User.findOne({ firebaseUid: userId });

    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      });
      return;
    }

    const tree = await FamilyTree.findById(treeId);
    if (!tree) {
      res.status(404).json({
        success: false,
        error: 'Family tree not found',
      });
      return;
    }

    const member = await FamilyMember.create({
      name,
      gender,
      surname: tree.surname,
      parentId: parentId || undefined,
      spouseId: spouseId || undefined,
      familyTreeId: treeId,
      createdBy: user._id,
      ...otherData,
    });

    // Update parent's children array if parent exists
    if (parentId) {
      await FamilyMember.findByIdAndUpdate(parentId, {
        $push: { children: member._id },
      });
    }

    // Update spouse's spouseId if spouse exists
    if (spouseId) {
      await FamilyMember.findByIdAndUpdate(spouseId, {
        spouseId: member._id,
      });
    }

    // Add to tree members
    await FamilyTree.findByIdAndUpdate(treeId, {
      $push: { members: member._id },
    });

    res.status(201).json({
      success: true,
      data: {
        id: member._id,
        name: member.name,
      },
    });
  } catch (error) {
    console.error('Add family member error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to add family member',
    });
  }
};
