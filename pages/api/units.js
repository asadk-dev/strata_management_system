import dbConnect from '../../lib/mongoose';
import Unit from '../../models/Unit';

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
        const units = await Unit.find({});
        res.status(200).json({ units });
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch units' });
      }
      break;

    case 'POST':
      try {
        const unit = await Unit.create(body);
        res.status(201).json(unit);
      } catch (error) {
        res.status(500).json({ error: 'Failed to create unit' });
      }
      break;

    case 'PUT':
      try {
        const updatedUnit = await Unit.findOneAndUpdate(
          { unitNumber: body.unitNumber },
          body,
          { new: true }
        );
        if (!updatedUnit) {
          return res.status(404).json({ error: 'Unit not found' });
        }
        res.status(200).json(updatedUnit);
      } catch (error) {
        res.status(500).json({ error: 'Failed to update unit' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}
