import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const timestamps = { timestamps: true };

// Dashboard login
export const Admin = model(
  'Admin',
  new Schema(
    {
      email: { type: String, required: true, unique: true, lowercase: true, trim: true },
      password: { type: String, required: true },
    },
    timestamps
  )
);

// The portfolio has a single profile document.
const profileSchema = new Schema(
  {
    name: { type: String, default: '' },
    title: { type: String, default: '' },
    roles: [{ type: String }], // rotating words in the hero
    tagline: { type: String, default: '' },
    about: { type: String, default: '' },
    location: { type: String, default: '' },
    availability: { type: String, default: '' },
    email: { type: String, default: '' },
    github: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    resumeUrl: { type: String, default: '' },
    photo: { type: String, default: '/profile.jpg' }, // URL or uploaded image (data URL)
    accent: { type: String, default: '#c9a35d' },
    stats: [{ _id: false, label: String, value: String }],
  },
  timestamps
);

profileSchema.statics.getSingleton = async function () {
  return (await this.findOne()) || this.create({});
};

export const Profile = model('Profile', profileSchema);

export const Project = model(
  'Project',
  new Schema(
    {
      title: { type: String, required: [true, 'Title is required'], trim: true },
      description: { type: String, default: '' },
      role: { type: String, default: '' }, // what I did on it
      tech: [{ type: String }],
      image: { type: String, default: '' },
      github: { type: String, default: '' },
      live: { type: String, default: '' },
      featured: { type: Boolean, default: false },
      order: { type: Number, default: 0 },
    },
    timestamps
  )
);

export const Skill = model(
  'Skill',
  new Schema(
    {
      name: { type: String, required: [true, 'Name is required'], trim: true },
      group: { type: String, default: 'Other', trim: true },
      order: { type: Number, default: 0 },
    },
    timestamps
  )
);

export const Experience = model(
  'Experience',
  new Schema(
    {
      role: { type: String, required: [true, 'Role is required'], trim: true },
      company: { type: String, default: '' },
      location: { type: String, default: '' },
      start: { type: String, default: '' },
      end: { type: String, default: '' },
      description: { type: String, default: '' },
      order: { type: Number, default: 0 },
    },
    timestamps
  )
);

export const Education = model(
  'Education',
  new Schema(
    {
      degree: { type: String, required: [true, 'Degree is required'], trim: true },
      school: { type: String, default: '' },
      start: { type: String, default: '' },
      end: { type: String, default: '' },
      description: { type: String, default: '' },
      order: { type: Number, default: 0 },
    },
    timestamps
  )
);

export const Certification = model(
  'Certification',
  new Schema(
    {
      name: { type: String, required: [true, 'Name is required'], trim: true },
      issuer: { type: String, default: '' },
      date: { type: String, default: '' },
      url: { type: String, default: '' },
      order: { type: Number, default: 0 },
    },
    timestamps
  )
);

// Messages sent from the contact form
export const Message = model(
  'Message',
  new Schema(
    {
      name: { type: String, required: true, trim: true, maxlength: 100 },
      email: { type: String, required: true, trim: true, lowercase: true, maxlength: 200 },
      message: { type: String, required: true, trim: true, maxlength: 3000 },
      read: { type: Boolean, default: false },
    },
    timestamps
  )
);
