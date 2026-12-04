import { body, validationResult } from 'express-validator';
import bcrypt from 'bcrypt';
import {
    createUser,
    authenticateUser,
    getAllUsers
} from '../models/users.js';

import { getVolunteerProjects } from '../models/volunteers.js';

// Validate registration form fields
const registrationValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Your name is required.')
        .isLength({ min: 2, max: 100 })
        .withMessage('Your name must be between 2 and 100 characters.'),

    body('email')
        .trim()
        .notEmpty()
        .withMessage('Your email address is required.')
        .isEmail()
        .withMessage('Please enter a valid email address.')
        .normalizeEmail(),

    body('password')
        .custom((password, { req }) => {
            const email = String(req.body.email || '').trim().toLowerCase();

            const isCourseAdminAccount =
                email === 'admin@example.com' &&
                password === 'cse340!';

            if (!isCourseAdminAccount && password.length < 8) {
                throw new Error('Your password must contain at least 8 characters.');
            }

            return true;
        })
        .custom(password => {
            if (Buffer.byteLength(password, 'utf8') > 72) {
                throw new Error('Your password must not exceed 72 bytes.');
            }
            return true;
        }),

    body('confirmPassword')
        .notEmpty()
        .withMessage('Please confirm your password.')
        .custom((confirmPassword, { req }) => {
            if (confirmPassword !== req.body.password) {
                throw new Error('Passwords do not match.');
            }
            return true;
        })
];

// Display registration form
const showUserRegistrationForm = (req, res) => {
    const title = 'Create an Account';

    res.render('register', {
        title,
        errors: [],
        values: {}
    });
};

// Process registration form
const processUserRegistrationForm = async (req, res, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).render('register', {
                title: 'Create an Account',
                errors: errors.array(),
                values: {
                    name: req.body.name,
                    email: req.body.email
                }
            });
        }

        const { name, email, password } = req.body;

        const passwordHash = await bcrypt.hash(password, 10);

        const userId = await createUser(name, email, passwordHash);

        req.flash('success', 'Your account has been created successfully!');

        console.log('New user registered with ID:', userId);

        return res.redirect('/register');

    } catch (err) {
        if (err.code === '23505') {
            return res.status(409).render('register', {
                title: 'Create an Account',
                errors: [
                    { msg: 'An account with this email address already exists.' }
                ],
                values: {
                    name: req.body.name,
                    email: req.body.email
                }
            });
        }

        next(err);
    }
};

// Accept only valid internal project destinations
const getSafeReturnTo = (value) => {
    if (typeof value !== 'string') {
        return null;
    }

    return /^\/project\/\d+$/.test(value) ? value : null;
};

// Display login form
const showLoginForm = (req, res) => {
    const title = 'Login';
    const returnTo = getSafeReturnTo(req.query.returnTo);

    if (req.query.loggedOut === '1') {
        req.flash('success', 'You have logged out successfully.');
    }

    res.render('login', { title, returnTo: returnTo || '' });
};

// Process login form
const processLoginForm = async (req, res, next) => {
    const { email, password } = req.body;
    const returnTo = getSafeReturnTo(req.body.returnTo);

    try {
        const user = await authenticateUser(email, password);

        if (!user) {
            req.flash('error', 'Invalid email or password.');
            return res.redirect('/login');
        }

        // Regenerate the session to protect against session fixation
        req.session.regenerate((err) => {
            if (err) {
                return next(err);
            }

            // Store authenticated user information in the session
            req.session.user = user;

            req.flash('success', 'Login successful!');

            if (res.locals.NODE_ENV === 'development') {
                console.log('User logged in:', user);
            }

            req.session.save((saveErr) => {
                if (saveErr) {
                    return next(saveErr);
                }

                return res.redirect(returnTo || '/dashboard');
            });
        });

    } catch (error) {
        console.error('Error during login:', error);
        req.flash('error', 'An error occurred during login. Please try again.');
        return res.redirect('/login');
    }
};


// Protect routes that require an authenticated user
const requireLogin = (req, res, next) => {
    if (!req.session || !req.session.user) {
        req.flash('error', 'You must be logged in to access that page.');
        return res.redirect('/login');
    }

    next();
};

// Middleware factory to require a specific user role
const requireRole = (role) => {
    return (req, res, next) => {
        if (!req.session || !req.session.user) {
            req.flash('error', 'You must be logged in to access this page.');
            return res.redirect('/login');
        }

        if (req.session.user.role_name !== role) {
            req.flash('error', 'You do not have permission to access this page.');
            return res.redirect('/dashboard');
        }

        next();
    };
};
// Display the authenticated user's dashboard
const showDashboard = async (req, res, next) => {
    try {
        const user = req.session.user;

        const volunteerProjects = await getVolunteerProjects(
            user.user_id
        );

        res.render('dashboard', {
            title: 'Dashboard',
            name: user.name,
            email: user.email,
            volunteerProjects
        });
    } catch (error) {
        next(error);
    }
};
// Display all registered users (admin only)
const showUsers = async (req, res, next) => {
    try {
        const users = await getAllUsers();

        res.render('users', {
            title: 'Registered Users',
            users
        });
    } catch (error) {
        next(error);
    }
};
// Process logout
const processLogout = (req, res, next) => {
    req.session.destroy((err) => {
        if (err) {
            return next(err);
        }

        res.clearCookie('connect.sid');

        return res.redirect('/login?loggedOut=1');
    });
};

export {
    showUserRegistrationForm,
    processUserRegistrationForm,
    registrationValidation,
    showLoginForm,
    processLoginForm,
    processLogout,
    requireLogin,
    requireRole,
    showDashboard,
    showUsers
};
