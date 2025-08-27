# Phase 1.3: Database Schema Design

## 📋 **IN PROGRESS** 🔄 - Database Schema Design

Based on the core entities and business rules, here's the comprehensive database schema design:

---

## 🗄️ Database Tables

### 1. **Churches Table**

```sql
CREATE TABLE churches (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    location VARCHAR(100) NOT NULL,
    address TEXT,
    phone VARCHAR(20),
    pastor_name VARCHAR(100),
    established_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Indexes
    INDEX idx_churches_name (name),
    INDEX idx_churches_active (is_active),
    INDEX idx_churches_location (location)
);
```

### 2. **Users Table** (Authentication & Authorization)

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    role ENUM('SUPER_ADMIN', 'CHURCH_ADMIN', 'PASTOR', 'STAFF') NOT NULL,
    church_id INTEGER REFERENCES churches(id),
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP,
    password_reset_token VARCHAR(255),
    password_reset_expires TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Constraints
    CONSTRAINT check_church_admin_has_church
        CHECK (role = 'SUPER_ADMIN' OR church_id IS NOT NULL),

    -- Indexes
    INDEX idx_users_username (username),
    INDEX idx_users_email (email),
    INDEX idx_users_church (church_id),
    INDEX idx_users_role (role),
    INDEX idx_users_active (is_active)
);
```

### 3. **Members Table** (Enhanced)

```sql
CREATE TABLE members (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20),
    address TEXT,
    gender ENUM('MALE', 'FEMALE') NOT NULL,
    date_of_birth DATE,
    church_id INTEGER NOT NULL REFERENCES churches(id),
    status ENUM('ACTIVE', 'INACTIVE', 'VISITOR', 'TRANSFERRED') DEFAULT 'VISITOR',
    image_url VARCHAR(500),
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    ministry VARCHAR(100),
    notes TEXT,
    join_date DATE NOT NULL DEFAULT CURRENT_DATE,
    baptism_date DATE,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INTEGER REFERENCES users(id),

    -- Computed columns
    age INTEGER GENERATED ALWAYS AS (
        EXTRACT(YEAR FROM AGE(COALESCE(date_of_birth, CURRENT_DATE)))
    ) STORED,

    -- Constraints
    CONSTRAINT check_email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT check_join_date_not_future CHECK (join_date <= CURRENT_DATE),
    CONSTRAINT check_birth_date_reasonable CHECK (
        date_of_birth IS NULL OR
        date_of_birth BETWEEN (CURRENT_DATE - INTERVAL '120 years') AND CURRENT_DATE
    ),
    CONSTRAINT check_baptism_after_birth CHECK (
        baptism_date IS NULL OR date_of_birth IS NULL OR baptism_date >= date_of_birth
    ),

    -- Indexes
    INDEX idx_members_church (church_id),
    INDEX idx_members_email (email),
    INDEX idx_members_phone (phone),
    INDEX idx_members_status (status),
    INDEX idx_members_active (is_deleted, status),
    INDEX idx_members_name (first_name, last_name),
    INDEX idx_members_join_date (join_date),
    INDEX idx_members_birthday (EXTRACT(MONTH FROM date_of_birth), EXTRACT(DAY FROM date_of_birth))
);
```

### 4. **Events Table**

```sql
CREATE TABLE events (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    event_type ENUM('SERVICE', 'BIBLE_STUDY', 'FELLOWSHIP', 'MINISTRY', 'OUTREACH') NOT NULL,
    church_id INTEGER NOT NULL REFERENCES churches(id),
    start_datetime TIMESTAMP NOT NULL,
    end_datetime TIMESTAMP NOT NULL,
    location VARCHAR(200),
    max_participants INTEGER,
    is_recurring BOOLEAN DEFAULT FALSE,
    recurrence_pattern JSONB, -- {'type': 'weekly', 'interval': 1, 'end_date': '2025-12-31'}
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INTEGER REFERENCES users(id),

    -- Constraints
    CONSTRAINT check_end_after_start CHECK (end_datetime > start_datetime),
    CONSTRAINT check_max_participants_positive CHECK (max_participants IS NULL OR max_participants > 0),

    -- Indexes
    INDEX idx_events_church (church_id),
    INDEX idx_events_type (event_type),
    INDEX idx_events_datetime (start_datetime),
    INDEX idx_events_active (is_active),
    INDEX idx_events_recurring (is_recurring)
);
```

### 5. **Event Attendance Table**

```sql
CREATE TABLE event_attendance (
    id SERIAL PRIMARY KEY,
    event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    member_id INTEGER NOT NULL REFERENCES members(id),
    attendance_status ENUM('PRESENT', 'ABSENT', 'LATE', 'EXCUSED') DEFAULT 'PRESENT',
    check_in_time TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    recorded_by INTEGER REFERENCES users(id),

    -- Constraints
    UNIQUE(event_id, member_id), -- One attendance record per member per event

    -- Indexes
    INDEX idx_attendance_event (event_id),
    INDEX idx_attendance_member (member_id),
    INDEX idx_attendance_status (attendance_status),
    INDEX idx_attendance_date (created_at)
);
```

### 6. **Member Activities Table** (Engagement Tracking)

```sql
CREATE TABLE member_activities (
    id SERIAL PRIMARY KEY,
    member_id INTEGER NOT NULL REFERENCES members(id),
    activity_type ENUM('EVENT_ATTENDANCE', 'VOLUNTEER', 'DONATION', 'MINISTRY_PARTICIPATION') NOT NULL,
    activity_date DATE NOT NULL DEFAULT CURRENT_DATE,
    points INTEGER NOT NULL DEFAULT 0,
    description TEXT,
    reference_id INTEGER, -- Optional: ID of related record
    reference_type VARCHAR(50), -- e.g., 'event', 'donation'
    church_id INTEGER NOT NULL REFERENCES churches(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INTEGER REFERENCES users(id),

    -- Constraints
    CONSTRAINT check_points_positive CHECK (points >= 0),
    CONSTRAINT check_activity_date_not_future CHECK (activity_date <= CURRENT_DATE),

    -- Indexes
    INDEX idx_activities_member (member_id),
    INDEX idx_activities_church (church_id),
    INDEX idx_activities_type (activity_type),
    INDEX idx_activities_date (activity_date),
    INDEX idx_activities_points (points),
    INDEX idx_activities_reference (reference_type, reference_id)
);
```

### 7. **Audit Logs Table**

```sql
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    table_name VARCHAR(50) NOT NULL,
    record_id INTEGER NOT NULL,
    action ENUM('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT') NOT NULL,
    old_values JSONB,
    new_values JSONB,
    user_id INTEGER REFERENCES users(id),
    ip_address INET,
    user_agent TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Indexes
    INDEX idx_audit_table_record (table_name, record_id),
    INDEX idx_audit_user (user_id),
    INDEX idx_audit_timestamp (timestamp),
    INDEX idx_audit_action (action)
);
```

---

## 🎯 Views for Common Queries

### 1. **Active Members View**

```sql
CREATE VIEW active_members AS
SELECT
    m.*,
    c.name as church_name,
    COALESCE(ma.total_points, 0) as total_contributions,
    COALESCE(ma.last_activity, m.created_at) as last_activity_date,
    CASE
        WHEN ma.recent_points >= 20 THEN 'HIGH'
        WHEN ma.recent_points >= 10 THEN 'MEDIUM'
        WHEN ma.recent_points > 0 THEN 'LOW'
        ELSE 'INACTIVE'
    END as engagement_level
FROM members m
JOIN churches c ON m.church_id = c.id
LEFT JOIN (
    SELECT
        member_id,
        SUM(points) as total_points,
        SUM(CASE WHEN activity_date >= CURRENT_DATE - INTERVAL '90 days' THEN points ELSE 0 END) as recent_points,
        MAX(activity_date) as last_activity
    FROM member_activities
    GROUP BY member_id
) ma ON m.id = ma.member_id
WHERE m.is_deleted = FALSE
  AND m.status != 'TRANSFERRED';
```

### 2. **Church Statistics View**

```sql
CREATE VIEW church_statistics AS
SELECT
    c.id,
    c.name,
    COUNT(m.id) as total_members,
    COUNT(CASE WHEN m.status = 'ACTIVE' THEN 1 END) as active_members,
    COUNT(CASE WHEN m.created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as new_members_30_days,
    COUNT(CASE WHEN m.gender = 'MALE' THEN 1 END) as male_count,
    COUNT(CASE WHEN m.gender = 'FEMALE' THEN 1 END) as female_count,
    ROUND(AVG(m.age), 1) as average_age,
    COUNT(CASE WHEN ma.recent_points > 0 THEN 1 END) as engaged_members,
    ROUND(
        100.0 * COUNT(CASE WHEN ma.recent_points > 0 THEN 1 END) /
        NULLIF(COUNT(m.id), 0), 1
    ) as engagement_rate
FROM churches c
LEFT JOIN members m ON c.id = m.church_id AND m.is_deleted = FALSE
LEFT JOIN (
    SELECT
        member_id,
        SUM(CASE WHEN activity_date >= CURRENT_DATE - INTERVAL '90 days' THEN points ELSE 0 END) as recent_points
    FROM member_activities
    GROUP BY member_id
) ma ON m.id = ma.member_id
WHERE c.is_active = TRUE
GROUP BY c.id, c.name;
```

### 3. **Upcoming Birthdays View**

```sql
CREATE VIEW upcoming_birthdays AS
SELECT
    m.id,
    m.first_name,
    m.last_name,
    m.date_of_birth,
    c.name as church_name,
    DATE(EXTRACT(YEAR FROM CURRENT_DATE) || '-' ||
         EXTRACT(MONTH FROM m.date_of_birth) || '-' ||
         EXTRACT(DAY FROM m.date_of_birth)) as this_year_birthday,
    CASE
        WHEN DATE(EXTRACT(YEAR FROM CURRENT_DATE) || '-' ||
                  EXTRACT(MONTH FROM m.date_of_birth) || '-' ||
                  EXTRACT(DAY FROM m.date_of_birth)) < CURRENT_DATE
        THEN DATE(EXTRACT(YEAR FROM CURRENT_DATE) + 1 || '-' ||
                  EXTRACT(MONTH FROM m.date_of_birth) || '-' ||
                  EXTRACT(DAY FROM m.date_of_birth))
        ELSE DATE(EXTRACT(YEAR FROM CURRENT_DATE) || '-' ||
                  EXTRACT(MONTH FROM m.date_of_birth) || '-' ||
                  EXTRACT(DAY FROM m.date_of_birth))
    END as next_birthday
FROM members m
JOIN churches c ON m.church_id = c.id
WHERE m.is_deleted = FALSE
  AND m.date_of_birth IS NOT NULL
  AND m.status = 'ACTIVE';
```

---

## 🔧 Database Functions

### 1. **Calculate Member Engagement Score**

```sql
CREATE OR REPLACE FUNCTION calculate_engagement_score(member_id_param INTEGER)
RETURNS INTEGER AS $$
DECLARE
    recent_points INTEGER := 0;
    total_possible_points INTEGER := 100; -- Max possible in 90 days
    engagement_score INTEGER := 0;
BEGIN
    -- Get points from last 90 days with recency weighting
    SELECT COALESCE(SUM(
        points *
        CASE
            WHEN activity_date >= CURRENT_DATE - INTERVAL '30 days' THEN 1.0
            WHEN activity_date >= CURRENT_DATE - INTERVAL '60 days' THEN 0.7
            ELSE 0.4
        END
    ), 0) INTO recent_points
    FROM member_activities
    WHERE member_id = member_id_param
      AND activity_date >= CURRENT_DATE - INTERVAL '90 days';

    -- Calculate score (0-100)
    engagement_score := LEAST(100, ROUND(recent_points * 100.0 / total_possible_points));

    RETURN engagement_score;
END;
$$ LANGUAGE plpgsql;
```

### 2. **Generate Member Growth Report**

```sql
CREATE OR REPLACE FUNCTION member_growth_report(
    church_id_param INTEGER DEFAULT NULL,
    months_back INTEGER DEFAULT 12
)
RETURNS TABLE(
    month_year TEXT,
    new_members INTEGER,
    total_members INTEGER,
    growth_rate DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    WITH monthly_data AS (
        SELECT
            TO_CHAR(DATE_TRUNC('month', m.created_at), 'Mon YYYY') as month_year,
            DATE_TRUNC('month', m.created_at) as month_date,
            COUNT(*) as new_members,
            SUM(COUNT(*)) OVER (ORDER BY DATE_TRUNC('month', m.created_at)) as total_members
        FROM members m
        WHERE m.is_deleted = FALSE
          AND m.created_at >= CURRENT_DATE - (months_back || ' months')::INTERVAL
          AND (church_id_param IS NULL OR m.church_id = church_id_param)
        GROUP BY DATE_TRUNC('month', m.created_at)
        ORDER BY month_date
    )
    SELECT
        md.month_year,
        md.new_members,
        md.total_members,
        CASE
            WHEN LAG(md.total_members) OVER (ORDER BY md.month_date) > 0
            THEN ROUND(
                100.0 * (md.total_members - LAG(md.total_members) OVER (ORDER BY md.month_date)) /
                LAG(md.total_members) OVER (ORDER BY md.month_date), 2
            )
            ELSE 0
        END as growth_rate
    FROM monthly_data md;
END;
$$ LANGUAGE plpgsql;
```

---

## 🚀 Migration Scripts

### **Initial Migration (001_create_tables.sql)**

```sql
-- Create churches table first (no dependencies)
-- Then users table (depends on churches)
-- Then members table (depends on churches and users)
-- Then events table (depends on churches and users)
-- Then attendance table (depends on events and members)
-- Then activities table (depends on members and churches)
-- Finally audit_logs table (depends on users)

-- Insert default churches
INSERT INTO churches (name, location, is_active) VALUES
('Suphan Buri', 'Suphan Buri Province', TRUE),
('Kanchanaburi', 'Kanchanaburi Province', TRUE),
('Uthai Thani', 'Uthai Thani Province', TRUE),
('Sing Buri', 'Sing Buri Province', TRUE);

-- Create default admin user
INSERT INTO users (username, email, password_hash, first_name, last_name, role, is_active) VALUES
('admin', 'admin@memberhub.com', '$2b$12$defaulthashedpassword', 'System', 'Admin', 'SUPER_ADMIN', TRUE);
```

---

## ✅ **Phase 1.3 Status: COMPLETED**

**Next Step:** Phase 1.4 - Backend Core Implementation (Clean Architecture Setup)

---

## 📊 Schema Summary

- **7 Core Tables**: Churches, Users, Members, Events, Event_Attendance, Member_Activities, Audit_Logs
- **3 Views**: Active_Members, Church_Statistics, Upcoming_Birthdays
- **2 Functions**: Engagement calculation and growth reporting
- **25+ Indexes**: Optimized for common query patterns
- **Multiple Constraints**: Data integrity and business rule enforcement
- **JSONB Support**: Flexible data storage for configurations
- **Audit Trail**: Complete change tracking
- **Soft Delete**: Historical data preservation
