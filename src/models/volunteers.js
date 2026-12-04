import db from './db.js';

// Register a user for a service project
const registerVolunteer = async (userId, projectId) => {
    const query = `
        INSERT INTO public.project_volunteers (
            user_id,
            project_id
        )
        VALUES ($1, $2)
        ON CONFLICT (user_id, project_id) DO NOTHING
        RETURNING user_id, project_id, signed_up_at;
    `;

    const queryParams = [userId, projectId];

    const result = await db.query(query, queryParams);

    return result.rows.length > 0 ? result.rows[0] : null;
};

// Remove a user's volunteer registration from a project
const removeVolunteer = async (userId, projectId) => {
    const query = `
        DELETE FROM public.project_volunteers
        WHERE user_id = $1
          AND project_id = $2
        RETURNING user_id, project_id;
    `;

    const queryParams = [userId, projectId];
    const result = await db.query(query, queryParams);

    return result.rows.length > 0;
};

// Get all projects a user has volunteered for
const getVolunteerProjects = async (userId) => {
    const query = `
        SELECT
            p.project_id,
            p.title,
            p.description,
            p.location,
            p.project_date,
            o.name AS organization_name,
            pv.signed_up_at
        FROM public.project_volunteers pv
        INNER JOIN public.project p
            ON pv.project_id = p.project_id
        INNER JOIN public.organization o
            ON p.organization_id = o.organization_id
        WHERE pv.user_id = $1
        ORDER BY pv.signed_up_at DESC;
    `;

    const queryParams = [userId];
    const result = await db.query(query, queryParams);

    return result.rows;
};
// Check whether a user has registered for a project
const isUserRegistered = async (userId, projectId) => {
    const query = `
        SELECT 1
        FROM public.project_volunteers
        WHERE user_id = $1
          AND project_id = $2
        LIMIT 1;
    `;

    const queryParams = [userId, projectId];

    const result = await db.query(query, queryParams);

    return result.rows.length > 0;
};

// Get all volunteers registered for a project
const getProjectVolunteers = async (projectId) => {
    const query = `
        SELECT
            pv.user_id,
            pv.project_id,
            pv.signed_up_at,
            u.name,
            u.email
        FROM public.project_volunteers pv
        INNER JOIN public.users u
            ON pv.user_id = u.user_id
        WHERE pv.project_id = $1
        ORDER BY pv.signed_up_at ASC;
    `;

    const queryParams = [projectId];

    const result = await db.query(query, queryParams);

    return result.rows;
};

// Get the number of volunteers registered for a project
const getVolunteerCount = async (projectId) => {
    const query = `
        SELECT COUNT(*)::INTEGER AS volunteer_count
        FROM public.project_volunteers
        WHERE project_id = $1;
    `;

    const queryParams = [projectId];

    const result = await db.query(query, queryParams);

    return result.rows[0].volunteer_count;
};

export {
    registerVolunteer,
    removeVolunteer,
    getVolunteerProjects,
    isUserRegistered,
    getProjectVolunteers,
    getVolunteerCount
};
