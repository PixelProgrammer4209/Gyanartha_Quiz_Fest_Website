-- 1. Club accounts (RBAC: admin vs organizer; NO public signup)
CREATE TABLE users (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role          VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'organizer')),
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. The 4 quizzes (Day 1: 2 quizzes, Day 2: 2 quizzes)
CREATE TABLE quizzes (
    id                  SERIAL PRIMARY KEY,
    slug                VARCHAR(50) UNIQUE NOT NULL,
    title               VARCHAR(120) NOT NULL,
    description         TEXT NOT NULL DEFAULT '',
    quiz_day            SMALLINT NOT NULL CHECK (quiz_day IN (1, 2)),
    slot_time           VARCHAR(50) NOT NULL DEFAULT 'TBD',
    fee_inr             INTEGER NOT NULL DEFAULT 0 CHECK (fee_inr >= 0),
    prize_pool          VARCHAR(100) NOT NULL DEFAULT 'TBD',
    quizmaster_name     VARCHAR(100) NOT NULL DEFAULT 'TBD',
    is_registration_open BOOLEAN NOT NULL DEFAULT TRUE
);

-- 3. One row per team registration submission
CREATE TABLE registrations (
    id              SERIAL PRIMARY KEY,
    reg_code        VARCHAR(20) UNIQUE NOT NULL,       -- e.g. GYN-2027-001
    team_name       VARCHAR(120),                      -- optional for lone wolves
    total_fee_inr   INTEGER NOT NULL DEFAULT 0,
    utr_number      VARCHAR(50) UNIQUE,                -- blocks reusing the same UTR
    screenshot_path TEXT,                              -- UUID filename on disk
    payment_status  VARCHAR(20) NOT NULL DEFAULT 'pending'
                    CHECK (payment_status IN ('pending', 'verified', 'rejected')),
    rejection_note  TEXT,
    verified_by     INTEGER REFERENCES users(id),
    verified_at     TIMESTAMPTZ,
    email_sent      BOOLEAN NOT NULL DEFAULT FALSE,
    checked_in      BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Team members (1 required + up to 3 optional teammates = max 4)
CREATE TABLE team_members (
    id              SERIAL PRIMARY KEY,
    registration_id INTEGER NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
    is_leader       BOOLEAN NOT NULL DEFAULT FALSE,
    full_name       VARCHAR(120) NOT NULL,
    age             SMALLINT CHECK (age > 0 AND age < 120),
    email           VARCHAR(150) NOT NULL,
    phone           VARCHAR(20),
    category        VARCHAR(30) NOT NULL
                    CHECK (category IN ('school', 'college', 'working_professional'))
);

-- 5. Which quizzes each team registered for (many-to-many link)
CREATE TABLE registration_quizzes (
    registration_id INTEGER NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
    quiz_id         INTEGER NOT NULL REFERENCES quizzes(id) ON DELETE RESTRICT,
    PRIMARY KEY (registration_id, quiz_id)
);

-- 6. Key-value config so you can update undecided details from /admin/settings
CREATE TABLE site_settings (
    key         VARCHAR(60) PRIMARY KEY,
    value       TEXT NOT NULL,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
