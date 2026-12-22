INSERT INTO quizzes (slug, title, description, quiz_day, slot_time, fee_inr, prize_pool, quizmaster_name)
VALUES
    ('quiz-1', 'Day 1 — Morning Quiz',   'Details coming soon.', 1, 'TBD', 0, 'TBD', 'TBD'),
    ('quiz-2', 'Day 1 — Afternoon Quiz', 'Details coming soon.', 1, 'TBD', 0, 'TBD', 'TBD'),
    ('quiz-3', 'Day 2 — Morning Quiz',   'Details coming soon.', 2, 'TBD', 0, 'TBD', 'TBD'),
    ('quiz-4', 'Day 2 — Afternoon Quiz', 'Details coming soon.', 2, 'TBD', 0, 'TBD', 'TBD')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO site_settings (key, value)
VALUES
    ('fest_dates', 'March 2027 (Dates TBD)'),
    ('venue', 'Government Engineering College, Thrissur'),
    ('upi_id', 'tbd@upi'),
    ('whatsapp_group_link', ''),
    ('registrations_open', 'false')
ON CONFLICT (key) DO NOTHING;
