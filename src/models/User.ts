import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  firebaseUid: string;
  phoneNumber: string;
  email?: string;
  firstName: string;
  lastName: string;
  surname: string;
  city?: string;
  profilePic?: string;
  age?: number;
  occupation?: string;
  familyMemberId?: mongoose.Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    firebaseUid: { type: String, required: true, unique: true, index: true },
    phoneNumber: { type: String, required: true, unique: true },
    email: { type: String, sparse: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    surname: { type: String, required: true, index: true },
    city: { type: String },
    profilePic: { type: String },
    age: { type: Number, min: 0 },
    occupation: { type: String },
    familyMemberId: { type: Schema.Types.ObjectId, ref: 'FamilyMember' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model<IUser>('User', UserSchema);
