const express = require('express');
const passport = require('passport');
const { generateToken } = require('../utils/jwt');

const router = express.Router();

// redirect to Google
router.get('/google', passport.authenticate('google', {
  scope: ['profile', 'email']
}));

// process callback
router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/auth/failure' }),
  (req, res) => {
    //TODO maybe set coolie
    const token = generateToken(req.user);
    res.json({ token });
  }
);

router.get('/auth/failure', (req, res) => {
  res.status(401).json({ error: 'Authorization failed' });
});

module.exports = router;
