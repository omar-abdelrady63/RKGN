const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/User');
const logger = require('../utils/logger');

passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: process.env.GITHUB_CALLBACK_URL || "http://localhost:3000/api/auth/callback/github",
    scope: ['user:email'],
    proxy: true
},
    async (accessToken, refreshToken, profile, done) => {
        try {
            logger.debug({ githubId: profile.id }, 'Processing GitHub profile');

            let user = await User.findOne({ githubId: profile.id });

            if (user) {
                return done(null, user);
            }

            let email = null;
            if (profile.emails && profile.emails.length > 0) {
                email = profile.emails[0].value;
            }

            logger.debug({ hasEmail: Boolean(email) }, 'GitHub profile email resolved');

            if (!email) {
                logger.warn({ githubId: profile.id }, 'GitHub auth failed: no email in profile');
            }

            if (email) {
                user = await User.findOne({ email });
                if (user) {
                    logger.debug('Linking GitHub account to existing user');
                    user.githubId = profile.id;
                    if (!user.avatar && profile.photos && profile.photos.length > 0) {
                        user.avatar = profile.photos[0].value;
                    }
                    await user.save();
                    return done(null, user);
                }
            }

            logger.debug('Creating user from GitHub profile');
            user = new User({
                username: profile.displayName || profile.username,
                email: email,
                githubId: profile.id,
                avatar: (profile.photos && profile.photos.length > 0) ? profile.photos[0].value : null
            });

            await user.save();
            done(null, user);
        } catch (err) {
            logger.error({ err }, 'GitHub auth failed');
            done(err, null);
        }
    }
));


passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || "http://localhost:3000/api/auth/callback/google"
},
    async (accessToken, refreshToken, profile, done) => {
        try {
            let user = await User.findOne({ email: profile.emails[0].value });

            if (user) {
                if (!user.googleId) {
                    user.googleId = profile.id;
                    user.avatar = profile.photos[0].value;
                    await user.save();
                }
                return done(null, user);
            }

            user = new User({
                username: profile.displayName,
                email: profile.emails[0].value,
                googleId: profile.id,
                avatar: profile.photos[0].value
            });

            await user.save();
            done(null, user);
        } catch (err) {
            logger.error({ err }, 'Google auth failed');
            done(err, null);
        }
    }
));

passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (err) {
        done(err, null);
    }
});
