const fs = require('fs').promises;
const path = require('path');

async function safeReadJSON(filePath) {
  try {
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return null;
    }
    throw new Error(`Error reading file ${path.basename(filePath)}: ${error.message}`);
  }
}

async function safeWriteJSON(filePath, data) {
  try {
    const dirPath = path.dirname(filePath);
    await fs.mkdir(dirPath, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    throw new Error(`Error writing file ${path.basename(filePath)}: ${error.message}`);
  }
}

async function safeDeleteFile(filePath) {
  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw new Error(`Error deleting file ${path.basename(filePath)}: ${error.message}`);
    }
  }
}

async function fixAllJSONFiles() {
  const dataDir = path.join(__dirname, '..', 'data');
  
  // Fix maintenance.json
  const maintenancePath = path.join(dataDir, 'maintenance.json');
  const maintenanceData = await safeReadJSON(maintenancePath);
  if (maintenanceData && maintenanceData.requests) {
    maintenanceData.requests = maintenanceData.requests.map(req => ({
      ...req,
      status: ['open', 'in_progress', 'completed'].includes(req.status) ? req.status : 'open',
      priority: ['low', 'medium', 'high'].includes(req.priority) ? req.priority : 'medium',
      submittedDate: req.submittedDate || new Date().toISOString()
    }));
    await safeWriteJSON(maintenancePath, maintenanceData);
    console.log('Fixed maintenance.json');
  }

  // Fix users.json
  const usersPath = path.join(dataDir, 'users.json');
  const usersData = await safeReadJSON(usersPath);
  if (usersData && usersData.users) {
    usersData.users = usersData.users.map(user => ({
      ...user,
      role: ['admin', 'treasurer', 'secretary', 'resident', 'maintenance'].includes(user.role) ? user.role : 'resident',
      unitId: user.unitId || user.unit_id || '',
      permissions: user.role === 'treasurer' ? [...(user.permissions || []), 'view_finances', 'manage_finances'] : (user.permissions || [])
    }));
    await safeWriteJSON(usersPath, usersData);
    console.log('Fixed users.json');
  }

  // Fix finance.json
  const financePath = path.join(dataDir, 'finance.json');
  const financeData = await safeReadJSON(financePath);
  if (financeData && financeData.transactions) {
    financeData.transactions = financeData.transactions.map(trans => ({
      ...trans,
      amount: typeof trans.amount === 'number' ? trans.amount : parseFloat(trans.amount) || 0,
      type: ['income', 'expense'].includes(trans.type) ? trans.type : 'expense',
      status: ['pending', 'completed', 'cancelled'].includes(trans.status) ? trans.status : 'pending',
      date: trans.date || trans.created_at || new Date().toISOString()
    }));
    await safeWriteJSON(financePath, financeData);
    console.log('Fixed finance.json');
  }
}

async function getUserDetails(userId) {
  const usersPath = path.join(__dirname, '..', 'data', 'users.json');
  const usersData = await safeReadJSON(usersPath);
  return usersData.users.find(user => user.id === userId);
}

async function updateUserDetails(userId, updates, adminId) {
  const usersPath = path.join(__dirname, '..', 'data', 'users.json');
  const usersData = await safeReadJSON(usersPath);
  
  // Verify admin permissions
  const admin = usersData.users.find(user => user.id === adminId && user.role === 'admin');
  if (!admin) {
    throw new Error('Unauthorized: Admin access required');
  }

  const userIndex = usersData.users.findIndex(user => user.id === userId);
  if (userIndex === -1) {
    throw new Error('User not found');
  }

  // Update user details including password if provided
  usersData.users[userIndex] = {
    ...usersData.users[userIndex],
    ...updates,
    updatedAt: new Date().toISOString()
  };

  await safeWriteJSON(usersPath, usersData);
  return usersData.users[userIndex];
}

module.exports = {
  safeReadJSON,
  safeWriteJSON,
  safeDeleteFile,
  fixAllJSONFiles,
  getUserDetails,
  updateUserDetails
};