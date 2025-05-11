import dbConnect from '../../lib/mongoose';
import Contact from '../../models/Contact';
import { isGuest } from '../../utils/auth';

export default async function handler(req, res) {
  await dbConnect();
  const { method, body } = req;

  // Block non-GET requests for guest users
  if (method !== 'GET' && isGuest(req)) {
    return res.status(403).json({ error: 'Guest users cannot perform this action' });
  }

  switch (method) {
    case 'GET':
      try {
        const messages = await Contact.find({});
        res.status(200).json({ messages });
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch messages' });
      }
      break;

    case 'POST':
      try {
        const message = await Contact.create({
          id: body.id,
          name: body.name,
          email: body.email,
          subject: body.subject,
          message: body.message,
          date: new Date(),
          status: 'New'
        });
        res.status(201).json(message);
      } catch (error) {
        res.status(500).json({ error: 'Failed to create message' });
      }
      break;

    case 'PUT':
      try {
        const updatedMessage = await Contact.findOneAndUpdate(
          { id: body.id },
          { status: body.status },
          { new: true }
        );
        if (!updatedMessage) {
          return res.status(404).json({ error: 'Message not found' });
        }
        res.status(200).json(updatedMessage);
      } catch (error) {
        res.status(500).json({ error: 'Failed to update message' });
      }
      break;

    case 'DELETE':
      try {
        const deletedMessage = await Contact.findOneAndDelete({ id: body.id });
        if (!deletedMessage) {
          return res.status(404).json({ error: 'Message not found' });
        }
        res.status(200).json({ message: 'Message deleted successfully' });
      } catch (error) {
        res.status(500).json({ error: 'Failed to delete message' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}