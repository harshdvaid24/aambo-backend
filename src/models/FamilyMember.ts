import mongoose, { Schema, Document } from 'mongoose';

export interface IFamilyMember extends Document {
  userId?: mongoose.Types.ObjectId;
  name: string;
  photo: string;
  parentId?: mongoose.Types.ObjectId;
  spouseId?: mongoose.Types.ObjectId;
  gender: 'male' | 'female';
  children: mongoose.Types.ObjectId[];
  dateOfBirth?: Date;
  dateOfDeath?: Date;
  isAlive: boolean;
  surname: string;
  city?: string;
  occupation?: string;
  notes?: string;
  expanded: boolean;
  currentNode: boolean;
  createdBy: mongoose.Types.ObjectId;
  familyTreeId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const FamilyMemberSchema = new Schema<IFamilyMember>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true },
    photo: { 
      type: String, 
      default: 'https://images.unsplash.com/photo-1520206444322-d2df0dd4e78e?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80' 
    },
    parentId: { type: Schema.Types.ObjectId, ref: 'FamilyMember', index: true },
    spouseId: { type: Schema.Types.ObjectId, ref: 'FamilyMember' },
    gender: { type: String, enum: ['male', 'female'], required: true },
    children: [{ type: Schema.Types.ObjectId, ref: 'FamilyMember' }],
    dateOfBirth: { type: Date },
    dateOfDeath: { type: Date },
    isAlive: { type: Boolean, default: true },
    surname: { type: String, required: true, index: true },
    city: { type: String },
    occupation: { type: String },
    notes: { type: String },
    expanded: { type: Boolean, default: false },
    currentNode: { type: Boolean, default: false },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    familyTreeId: { type: Schema.Types.ObjectId, ref: 'FamilyTree', required: true, index: true },
  },
  { timestamps: true }
);

FamilyMemberSchema.index({ familyTreeId: 1, surname: 1 });

export default mongoose.model<IFamilyMember>('FamilyMember', FamilyMemberSchema);
