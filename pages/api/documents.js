import dbConnect from '../../lib/mongoose';
import Document from '../../models/Document';

export default async function handler(req, res) {
  await dbConnect();
  const { method, body, headers } = req;
  
  const getUser = () => {
    const authHeader = headers.authorization;
    if (!authHeader) return null;
    try {
      return JSON.parse(atob(authHeader.split(' ')[1]));
    } catch (error) {
      return null;
    }
  };

  const user = getUser();
  if (!user || !['admin', 'secretary'].includes(user.role)) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  switch (method) {
    case 'GET':
      try {
        const documents = await Document.find({});
        res.status(200).json({ documents });
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch documents' });
      }
      break;

    case 'POST':
      try {
        const document = await Document.create({
          id: body.id,
          title: body.title,
          type: body.type,
          unitNumber: body.unitNumber,
          uploadedBy: user.username,
          uploadedAt: new Date(),
          fileName: body.fileName,
          path: body.path
        });
        res.status(201).json(document);
      } catch (error) {
        res.status(500).json({ error: 'Failed to create document' });
      }
      break;

    case 'DELETE':
      try {
        const deletedDoc = await Document.findOneAndDelete({ id: body.id });
        if (!deletedDoc) {
          return res.status(404).json({ error: 'Document not found' });
        }
        res.status(200).json({ message: 'Document deleted successfully' });
      } catch (error) {
        res.status(500).json({ error: 'Failed to delete document' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST', 'DELETE']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}