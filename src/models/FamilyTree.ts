import mongoose, { Schema, Document } from 'mongoose';

export interface IFamilyTree extends Document {
  name: string;
  rootMemberId: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  surname: string;
  isPublic: boolean;
  members: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const FamilyTreeSchema = new Schema<IFamilyTree>(
  {
    name: { type: String, required: true },
    rootMemberId: { type: Schema.Types.ObjectId, ref: 'FamilyMember', required: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    surname: { type: String, required: true, index: true },
    isPublic: { type: Boolean, default: false },
    members: [{ type: Schema.Types.ObjectId, ref: 'FamilyMember' }],
  },
  { timestamps: true }
);

export default mongoose.model<IFamilyTree>('FamilyTree', FamilyTreeSchema);
