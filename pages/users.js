const express = require('express');
const router = express.Router();
const { getUserDetails, updateUserDetails } = require('../utils/fileOperations');

// Add to your existing user edit form
router.get('/edit/:id', async (req, res) => {
  try {
    const user = await getUserDetails(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Only show password if admin
    const showPassword = req.user.role === 'admin';
    
    res.json({
      ...user,
      password: showPassword ? user.password : undefined
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/update/:id', async (req, res) => {
  try {
    const updates = {
      name: req.body.name,
      email: req.body.email,
      role: req.body.role,
      unitId: req.body.unitId
    };

    // Only allow password update if admin
    if (req.user.role === 'admin' && req.body.password) {
      updates.password = req.body.password;
    }

    const updatedUser = await updateUserDetails(
      req.params.id,
      updates,
      req.user.id // Pass admin ID for verification
    );

    res.json(updatedUser);
  } catch (error) {
    res.status(error.message.includes('Unauthorized') ? 403 : 500)
      .json({ error: error.message });
  }
});

module.exports = router;