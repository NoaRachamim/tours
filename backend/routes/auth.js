const express = require('express');
const router = express.Router();
const { registerUser, registerOrganization, login } = require('../controllers/authController');

router.post('/register/user', registerUser);
router.post('/register/organization', registerOrganization);
router.post('/login', login);

module.exports = router;