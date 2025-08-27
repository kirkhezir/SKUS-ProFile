# Entity Relationship Diagram - MemberHub

## 📊 Visual Database Schema

```mermaid
erDiagram
    CHURCHES {
        int id PK
        varchar name UK
        varchar location
        text address
        varchar phone
        varchar pastor_name
        date established_date
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    USERS {
        int id PK
        varchar username UK
        varchar email UK
        varchar password_hash
        varchar first_name
        varchar last_name
        enum role
        int church_id FK
        boolean is_active
        timestamp last_login
        varchar password_reset_token
        timestamp password_reset_expires
        timestamp created_at
        timestamp updated_at
    }

    MEMBERS {
        int id PK
        varchar first_name
        varchar last_name
        varchar email UK
        varchar phone
        text address
        enum gender
        date date_of_birth
        int church_id FK
        enum status
        varchar image_url
        varchar emergency_contact_name
        varchar emergency_contact_phone
        varchar ministry
        text notes
        date join_date
        date baptism_date
        boolean is_deleted
        timestamp created_at
        timestamp updated_at
        int created_by FK
        int age "computed"
    }

    EVENTS {
        int id PK
        varchar name
        text description
        enum event_type
        int church_id FK
        timestamp start_datetime
        timestamp end_datetime
        varchar location
        int max_participants
        boolean is_recurring
        jsonb recurrence_pattern
        boolean is_active
        timestamp created_at
        timestamp updated_at
        int created_by FK
    }

    EVENT_ATTENDANCE {
        int id PK
        int event_id FK
        int member_id FK
        enum attendance_status
        timestamp check_in_time
        text notes
        timestamp created_at
        timestamp updated_at
        int recorded_by FK
    }

    MEMBER_ACTIVITIES {
        int id PK
        int member_id FK
        enum activity_type
        date activity_date
        int points
        text description
        int reference_id
        varchar reference_type
        int church_id FK
        timestamp created_at
        int created_by FK
    }

    AUDIT_LOGS {
        int id PK
        varchar table_name
        int record_id
        enum action
        jsonb old_values
        jsonb new_values
        int user_id FK
        inet ip_address
        text user_agent
        timestamp timestamp
    }

    %% Relationships
    CHURCHES ||--o{ USERS : "belongs_to"
    CHURCHES ||--o{ MEMBERS : "belongs_to"
    CHURCHES ||--o{ EVENTS : "belongs_to"
    CHURCHES ||--o{ MEMBER_ACTIVITIES : "belongs_to"

    USERS ||--o{ MEMBERS : "created_by"
    USERS ||--o{ EVENTS : "created_by"
    USERS ||--o{ EVENT_ATTENDANCE : "recorded_by"
    USERS ||--o{ MEMBER_ACTIVITIES : "created_by"
    USERS ||--o{ AUDIT_LOGS : "performed_by"

    MEMBERS ||--o{ EVENT_ATTENDANCE : "attends"
    MEMBERS ||--o{ MEMBER_ACTIVITIES : "performs"

    EVENTS ||--o{ EVENT_ATTENDANCE : "has_attendance"
```

## 🔗 Key Relationships

### **One-to-Many Relationships:**

- **Church → Users**: A church can have multiple users (admins, pastors, staff)
- **Church → Members**: A church can have multiple members
- **Church → Events**: A church can host multiple events
- **User → Members**: A user can create multiple member records
- **User → Events**: A user can create multiple events
- **Member → Activities**: A member can have multiple activities
- **Event → Attendance**: An event can have multiple attendance records

### **Many-to-Many Relationships:**

- **Members ↔ Events**: Through `event_attendance` table
  - A member can attend multiple events
  - An event can have multiple members attending

### **Constraint Relationships:**

- **Members.church_id** → **Churches.id**: Members must belong to a church
- **Users.church_id** → **Churches.id**: Non-super-admin users must belong to a church
- **Events.church_id** → **Churches.id**: Events must belong to a church
- **Attendance.event_id** → **Events.id**: Attendance records must reference an event
- **Attendance.member_id** → **Members.id**: Attendance records must reference a member

## 🎯 Data Flow Patterns

### **Member Management Flow:**

1. **User** (with appropriate permissions) creates **Member** record
2. **Member** is assigned to a **Church**
3. **Member** can attend **Events** (recorded in **Event_Attendance**)
4. **Member** activities generate **Member_Activities** records
5. All changes are logged in **Audit_Logs**

### **Event Management Flow:**

1. **User** creates **Event** for their **Church**
2. **Members** of that **Church** can be marked as attending
3. **Event_Attendance** records track participation
4. Attendance generates **Member_Activities** for engagement scoring

### **Analytics Flow:**

1. **Member_Activities** feed engagement calculations
2. **Event_Attendance** provides participation metrics
3. **Church** statistics aggregate member data
4. **Audit_Logs** provide change history and compliance data

## 🔒 Security & Access Control

### **Row-Level Security:**

- **Church-based isolation**: Users can only access data for their assigned church(es)
- **Role-based permissions**: Different roles have different CRUD permissions
- **Audit trail**: All sensitive operations are logged with user context

### **Data Integrity:**

- **Foreign key constraints**: Prevent orphaned records
- **Check constraints**: Enforce business rules at database level
- **Unique constraints**: Prevent duplicate critical data
- **Soft deletes**: Preserve historical data while marking as deleted

## 📊 Performance Considerations

### **Indexing Strategy:**

- **Primary keys**: Fast row lookups
- **Foreign keys**: Efficient joins
- **Search fields**: Quick filtering (name, email, phone)
- **Date fields**: Time-based queries (birthdays, join dates)
- **Status fields**: Filter by active/inactive states

### **Query Optimization:**

- **Views**: Pre-calculated common queries
- **Functions**: Reusable business logic
- **Computed columns**: Real-time calculated fields
- **JSONB indexes**: Efficient flexible data queries

## 🎨 Design Principles Applied

### **Clean Architecture:**

- **Domain-driven design**: Entities reflect business concepts
- **Separation of concerns**: Each table has a single responsibility
- **Dependency inversion**: Foreign keys point toward stable entities

### **Database Best Practices:**

- **Normalized design**: Reduces data redundancy
- **Consistent naming**: Clear, descriptive field names
- **Flexible schemas**: JSONB for configuration data
- **Audit capabilities**: Complete change tracking

---

This ER diagram represents the foundation for our church membership management system, designed to support the analytics-heavy dashboard requirements while maintaining data integrity and supporting multi-church operations.
