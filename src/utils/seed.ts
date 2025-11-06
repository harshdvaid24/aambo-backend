import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import User from '../models/User';
import FamilyTree from '../models/FamilyTree';
import FamilyMember from '../models/FamilyMember';

dotenv.config();

const sampleData = [
  {
    id: 'id_3',
    name: 'Dilipbhai Bhatt',
    gender: 'male',
    wife: 'id_4',
    parentId: 'id_jentilal',
    children: ['id_1', 'id_10'],
    currentNode: true,
  },
  {
    id: 'id_4',
    name: 'Manjula Bhatt',
    gender: 'female',
    husband: 'id_3',
    parentId: 'id_bachubhai',
    children: ['id_1', 'id_astha'],
  },
  {
    id: 'id_1',
    name: 'Harsh Bhatt',
    gender: 'male',
    wife: 'id_2',
    parentId: 'id_3',
    children: [],
  },
  {
    id: 'id_2',
    name: 'Harigna Dave',
    gender: 'female',
    husband: 'id_1',
    parentId: 'id_5',
    children: [],
  },
  {
    id: 'id_jentilal',
    name: 'Jentilal Bhatt',
    gender: 'male',
    wife: 'id_jayaben',
    parentId: 'id_7',
    children: ['id_3', 'id_vinod'],
  },
  {
    id: 'id_jayaben',
    name: 'Jayben Bhatt',
    gender: 'female',
    husband: 'id_jentilal',
    parentId: 'id_govindji',
    children: ['id_3', 'id_vinod'],
  },
  {
    id: 'id_bachubhai',
    name: 'Bachubhai Godhaniya',
    gender: 'male',
    wife: 'id_kamalaben',
    children: ['id_4'],
  },
  {
    id: 'id_kamalaben',
    name: 'Kamalaben Godhaniya',
    gender: 'female',
    husband: 'id_bachubhai',
    children: ['id_4'],
  },
  {
    id: 'id_5',
    name: 'Maheshbhai Dave',
    gender: 'male',
    wife: 'id_6',
    children: ['id_2', 'id_omkar'],
  },
  {
    id: 'id_6',
    name: 'Daxaben Dave',
    gender: 'female',
    husband: 'id_5',
    children: ['id_2', 'id_31'],
  },
  {
    id: 'id_10',
    name: 'Sibling 1',
    gender: 'male',
    parentId: 'id_3',
    children: [],
  },
  {
    id: 'id_astha',
    name: 'Astha Purohit',
    gender: 'female',
    parentId: 'id_3',
    children: [],
  },
  {
    id: 'id_vinod',
    name: 'Vinod Bhatt',
    gender: 'male',
    parentId: 'id_jentilal',
    children: [],
  },
  {
    id: 'id_omkar',
    name: 'Omkar Dave',
    gender: 'male',
    wife: 'id_priyal',
    parentId: 'id_5',
    children: [],
  },
  {
    id: 'id_priyal',
    name: 'Priyal Dave',
    gender: 'female',
    husband: 'id_omkar',
    children: [],
  },
  {
    id: 'id_31',
    name: 'Sibling 2',
    gender: 'female',
    parentId: 'id_5',
    children: [],
  },
  {
    id: 'id_7',
    name: 'Great Grandfather Bhatt',
    gender: 'male',
    wife: 'id_7_wife',
    children: ['id_jentilal'],
  },
  {
    id: 'id_7_wife',
    name: 'Great Grandmother Bhatt',
    gender: 'female',
    husband: 'id_7',
    children: ['id_jentilal'],
  },
  {
    id: 'id_govindji',
    name: 'Great Grandfather Dave',
    gender: 'male',
    wife: 'id_govindji_wife',
    children: ['id_jayaben'],
  },
  {
    id: 'id_govindji_wife',
    name: 'Great Grandmother Dave',
    gender: 'female',
    husband: 'id_govindji',
    children: ['id_jayaben'],
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await FamilyTree.deleteMany({});
    await FamilyMember.deleteMany({});

    console.log('👤 Creating demo user...');
    const demoUser = await User.create({
      firebaseUid: 'dev-user-id',
      phoneNumber: '+919999999999',
      firstName: 'Demo',
      lastName: 'User',
      surname: 'Bhatt',
      email: 'demo@aambo.com',
      city: 'Ahmedabad',
      age: 30,
      occupation: 'Engineer',
    });

    console.log('👥 Creating additional users for directory...');
    const surnames = ['Patel', 'Shah', 'Mehta', 'Desai', 'Joshi', 'Trivedi', 'Bhatt', 'Dave'];
    const cities = ['Ahmedabad', 'Mumbai', 'Surat', 'Vadodara', 'Rajkot', 'Pune', 'Delhi', 'Bangalore'];
    const occupations = ['Engineer', 'Doctor', 'Teacher', 'Business', 'Artist', 'Student'];

    const usersToCreate = [];
    for (let i = 0; i < 50; i++) {
      const surname = surnames[i % surnames.length];
      usersToCreate.push({
        firebaseUid: `user-${i}`,
        phoneNumber: `+9198765${String(10000 + i).slice(-5)}`,
        firstName: `Person${i + 1}`,
        lastName: surname,
        surname,
        city: cities[i % cities.length],
        age: 20 + (i % 40),
        occupation: occupations[i % occupations.length],
        email: `person${i + 1}@example.com`,
      });
    }
    await User.insertMany(usersToCreate);

    console.log('🌳 Creating family tree...');
    const familyTree = await FamilyTree.create({
      name: 'Bhatt Family Tree',
      surname: 'Bhatt',
      ownerId: demoUser._id,
      rootMemberId: null, // Will update after creating root
      members: [],
    });

    console.log('👨‍👩‍👧‍👦 Creating family members...');
    const memberMap = new Map();

    // Create all members first
    for (const person of sampleData) {
      const member = await FamilyMember.create({
        name: person.name,
        gender: person.gender,
        surname: 'Bhatt',
        familyTreeId: familyTree._id,
        createdBy: demoUser._id,
        currentNode: person.currentNode || false,
        expanded: true,
        children: [],
      });
      memberMap.set(person.id, member._id);
    }

    // Update relationships
    for (const person of sampleData) {
      const memberId = memberMap.get(person.id);
      const updates: any = {};

      if (person.parentId) {
        const parentId = memberMap.get(person.parentId);
        updates.parentId = parentId;
        
        // Add to parent's children
        await FamilyMember.findByIdAndUpdate(parentId, {
          $push: { children: memberId },
        });
      }

      if (person.wife) {
        updates.spouseId = memberMap.get(person.wife);
      }
      if (person.husband) {
        updates.spouseId = memberMap.get(person.husband);
      }

      await FamilyMember.findByIdAndUpdate(memberId, updates);
    }

    // Update family tree with root member
    const rootMemberId = memberMap.get('id_7'); // Great Grandfather
    await FamilyTree.findByIdAndUpdate(familyTree._id, {
      rootMemberId,
      members: Array.from(memberMap.values()),
    });

    console.log('✅ Database seeded successfully!');
    console.log(`\n📊 Summary:`);
    console.log(`   Users created: ${(await User.countDocuments())} (including ${surnames.length} surnames)`);
    console.log(`   Family trees: ${await FamilyTree.countDocuments()}`);
    console.log(`   Family members: ${await FamilyMember.countDocuments()}`);
    console.log(`\n🔑 Test credentials:`);
    console.log(`   Token: dev-token`);
    console.log(`   User ID: ${demoUser._id}`);
    console.log(`   Tree ID: ${familyTree._id}\n`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
