BEGIN;

CREATE TABLE IF NOT EXISTS public.project_volunteers (
    user_id INTEGER NOT NULL,
    project_id INTEGER NOT NULL,
    signed_up_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT project_volunteers_pkey
        PRIMARY KEY (user_id, project_id),

    CONSTRAINT fk_project_volunteers_user
        FOREIGN KEY (user_id)
        REFERENCES public.users(user_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_project_volunteers_project
        FOREIGN KEY (project_id)
        REFERENCES public.project(project_id)
        ON DELETE CASCADE
);

COMMIT;