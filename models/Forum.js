import { Schema, model, models } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

const commentSchema = new Schema({
  content: { type: String, required: true },
  authorId: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const forumSchema = new Schema({
  id: { type: String, required: true, unique: true, default: uuidv4 }, // <-- Add this line
  title: { type: String, required: true },
  content: { type: String, required: true },
  category: { type: String, required: true },
  authorId: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  comments: [commentSchema]
});

const Forum = models.forums || model('forums', forumSchema);
export default Forum;