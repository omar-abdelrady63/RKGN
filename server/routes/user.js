const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const multer = require('multer');
const ImageKit = require('imagekit');
const logger = require('../utils/logger');

const imagekit = new ImageKit({
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT
});

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

router.post('/avatar', auth, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ msg: 'No file uploaded' });
        }

        const file = req.file;

        imagekit.upload({
            file: file.buffer,
            fileName: `avatar-${req.user.id}-${Date.now()}`,
            folder: '/avatars',
        }, async (error, result) => {
            if (error) {
                logger.error({ err: error }, 'ImageKit upload failed');
                return res.status(500).json({ msg: 'Error uploading image' });
            }

            try {
                const user = await User.findById(req.user.id);
                user.avatar = result.url;
                await user.save();
                res.json(user);
            } catch (dbError) {
                logger.error({ err: dbError }, 'Saving avatar failed');
                return res.status(500).json({ msg: 'Error saving user profile' });
            }
        });

    } catch (err) {
        logger.error({ err }, 'Avatar upload failed');
        res.status(500).send('Server Error');
    }
});

module.exports = router;
