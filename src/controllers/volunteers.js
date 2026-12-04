import { getProjectDetails } from '../models/projects.js';
import {
    registerVolunteer,
    removeVolunteer
} from '../models/volunteers.js';

// Process a user's volunteer registration for a project
const processVolunteerRegistration = async (req, res, next) => {
    try {
        const user = req.session?.user;

        if (!user?.user_id) {
            req.flash('error', 'Please log in to register as a volunteer.');
            return res.redirect('/login');
        }

        const projectIdValue = req.params.projectId;

        if (!/^\d+$/.test(projectIdValue)) {
            req.flash('error', 'Invalid project.');
            return res.redirect('/projects');
        }

        const projectId = Number(projectIdValue);

        if (!Number.isSafeInteger(projectId) || projectId <= 0) {
            req.flash('error', 'Invalid project.');
            return res.redirect('/projects');
        }

        const project = await getProjectDetails(projectId);

        if (!project) {
            return res.status(404).send('Project not found.');
        }

        const registration = await registerVolunteer(
            user.user_id,
            projectId
        );

        if (registration) {
            req.flash(
                'success',
                'You have successfully registered as a volunteer for this project.'
            );
        } else {
            req.flash(
                'success',
                'You are already registered for this project.'
            );
        }

        return res.redirect(`/project/${projectId}`);
    } catch (error) {
        next(error);
    }
};


// Process a user's request to withdraw from a service project
const processVolunteerRemoval = async (req, res, next) => {
    try {
        const user = req.session?.user;

        if (!user?.user_id) {
            req.flash('error', 'Please log in to manage your volunteer registrations.');
            return res.redirect('/login');
        }

        const projectIdValue = req.params.projectId;

        if (!/^\d+$/.test(projectIdValue)) {
            req.flash('error', 'Invalid project.');
            return res.redirect('/dashboard');
        }

        const projectId = Number(projectIdValue);

        if (!Number.isSafeInteger(projectId) || projectId <= 0) {
            req.flash('error', 'Invalid project.');
            return res.redirect('/dashboard');
        }

        const project = await getProjectDetails(projectId);

        if (!project) {
            return res.status(404).send('Project not found.');
        }

        const removed = await removeVolunteer(
            user.user_id,
            projectId
        );

        if (removed) {
            req.flash(
                'success',
                'You have successfully withdrawn from this service project.'
            );
        } else {
            req.flash(
                'error',
                'You were not registered for this service project.'
            );
        }

        const returnTo = req.body.returnTo;

        if (
            returnTo === '/dashboard' ||
            returnTo === `/project/${projectId}`
        ) {
            return res.redirect(returnTo);
        }

        return res.redirect('/dashboard');
    } catch (error) {
        next(error);
    }
};
export {
    processVolunteerRegistration,
    processVolunteerRemoval
};
