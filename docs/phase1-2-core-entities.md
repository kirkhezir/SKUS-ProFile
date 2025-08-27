# Phase 1.2: Core Entities & Business Rules Definition

## 📋 **IN PROGRESS** 🔄 - Define Core Entities

Based on the requirements analysis, here are the core domain entities and their business rules:

---

## 🏗️ Domain Entities

### 1. **Church Entity**

```python
# Domain Model
class Church:
    id: int
    name: str
    location: str
    address: str
    phone: str
    pastor_name: str
    established_date: date
    is_active: bool
    created_at: datetime
    updated_at: datetime

    # Business Rules:
    # - Church name must be unique
    # - Must have at least one active pastor/admin
    # - Cannot be deleted if has active members
    # - Location should be one of the predefined regions
```

### 2. **User Entity** (Authentication & Authorization)

```python
# Domain Model
class User:
    id: int
    username: str  # Unique
    email: str     # Unique
    password_hash: str
    first_name: str
    last_name: str
    role: UserRole  # Enum: SUPER_ADMIN, CHURCH_ADMIN, PASTOR, STAFF
    church_id: int  # Foreign Key
    is_active: bool
    last_login: datetime
    created_at: datetime
    updated_at: datetime

    # Business Rules:
    # - Username and email must be unique
    # - Password must meet complexity requirements
    # - SUPER_ADMIN can access all churches
    # - CHURCH_ADMIN can only access assigned church
    # - PASTOR can manage members in their church
    # - STAFF can view but not modify critical data
```

### 3. **Member Entity** (Enhanced)

```python
# Domain Model
class Member:
    id: int
    first_name: str
    last_name: str
    email: str  # Unique
    phone: str
    address: str
    gender: Gender  # Enum: MALE, FEMALE
    date_of_birth: date
    church_id: int  # Foreign Key
    status: MemberStatus  # Enum: ACTIVE, INACTIVE, VISITOR, TRANSFERRED
    image_url: str
    emergency_contact_name: str
    emergency_contact_phone: str
    ministry: str
    notes: text
    join_date: date
    baptism_date: date
    is_deleted: bool  # Soft delete
    created_at: datetime
    updated_at: datetime
    created_by: int  # Foreign Key to User

    # Business Rules:
    # - Email must be unique across all churches
    # - Phone should be unique within a church
    # - Age must be calculated from date_of_birth
    # - Status changes must be logged
    # - Cannot delete member with recent activity
    # - Must belong to exactly one church
    # - Join date cannot be in the future
```

### 4. **Event Entity**

```python
# Domain Model
class Event:
    id: int
    name: str
    description: text
    event_type: EventType  # Enum: SERVICE, BIBLE_STUDY, FELLOWSHIP, MINISTRY, OUTREACH
    church_id: int  # Foreign Key
    date: datetime
    end_date: datetime
    location: str
    max_participants: int
    is_recurring: bool
    recurrence_pattern: str  # JSON: {'type': 'weekly', 'interval': 1}
    is_active: bool
    created_at: datetime
    updated_at: datetime
    created_by: int  # Foreign Key to User

    # Business Rules:
    # - End date must be after start date
    # - Cannot create events in the past (unless admin)
    # - Recurring events create multiple instances
    # - Must belong to exactly one church
    # - Max participants must be positive or null (unlimited)
```

### 5. **Event Attendance Entity**

```python
# Domain Model
class EventAttendance:
    id: int
    event_id: int  # Foreign Key
    member_id: int  # Foreign Key
    attendance_status: AttendanceStatus  # Enum: PRESENT, ABSENT, LATE, EXCUSED
    check_in_time: datetime
    notes: str
    created_at: datetime
    updated_at: datetime
    recorded_by: int  # Foreign Key to User

    # Business Rules:
    # - One attendance record per member per event
    # - Check-in time must be within event timeframe
    # - Only church staff can record attendance
    # - Attendance affects member engagement score
```

### 6. **Member Activity Entity** (Engagement Tracking)

```python
# Domain Model
class MemberActivity:
    id: int
    member_id: int  # Foreign Key
    activity_type: ActivityType  # Enum: EVENT_ATTENDANCE, VOLUNTEER, DONATION, MINISTRY_PARTICIPATION
    activity_date: date
    points: int  # Contribution to engagement score
    description: str
    reference_id: int  # Optional: ID of related record (event, donation, etc.)
    church_id: int  # Foreign Key (for reporting)
    created_at: datetime
    created_by: int  # Foreign Key to User

    # Business Rules:
    # - Points must be positive
    # - Activity date cannot be in the future
    # - Each activity type has predefined point values
    # - Used to calculate member engagement metrics
```

### 7. **Audit Log Entity**

```python
# Domain Model
class AuditLog:
    id: int
    table_name: str
    record_id: int
    action: AuditAction  # Enum: CREATE, UPDATE, DELETE, LOGIN, LOGOUT
    old_values: json
    new_values: json
    user_id: int  # Foreign Key
    ip_address: str
    user_agent: str
    timestamp: datetime

    # Business Rules:
    # - Cannot be modified or deleted
    # - Automatically created for all sensitive operations
    # - Retains data for compliance and debugging
```

---

## 🔗 Entity Relationships

```
Church 1:N User (church_id)
Church 1:N Member (church_id)
Church 1:N Event (church_id)

User 1:N Member (created_by)
User 1:N Event (created_by)
User 1:N EventAttendance (recorded_by)
User 1:N MemberActivity (created_by)
User 1:N AuditLog (user_id)

Member 1:N EventAttendance (member_id)
Member 1:N MemberActivity (member_id)

Event 1:N EventAttendance (event_id)
```

---

## 📋 Business Rules & Constraints

### **Member Management Rules:**

1. **Unique Constraints:**

   - Email must be unique across entire system
   - Phone should be unique within each church
   - Username must be unique for users

2. **Validation Rules:**

   - First name and last name are required
   - Email must be valid format
   - Phone must be valid format
   - Date of birth cannot be in the future
   - Join date cannot be in the future

3. **Status Management:**

   - New members default to VISITOR status
   - Status changes must be logged in audit trail
   - TRANSFERRED members retain historical data
   - INACTIVE members don't count in active metrics

4. **Data Integrity:**
   - Soft delete for members (preserve historical data)
   - Cannot permanently delete members with activity records
   - Image uploads must be validated for type and size

### **Church Management Rules:**

1. **Access Control:**

   - SUPER_ADMIN can manage all churches
   - CHURCH_ADMIN can only manage assigned church
   - Users can only see members from their church(es)

2. **Data Constraints:**
   - Church cannot be deleted if it has active members
   - Church name must be unique
   - At least one admin user per church

### **Event Management Rules:**

1. **Scheduling:**

   - Events cannot be created in the past (admin exception)
   - End time must be after start time
   - Recurring events generate series automatically

2. **Attendance:**
   - One attendance record per member per event
   - Attendance can be modified within 24 hours
   - Late arrivals still count as present for engagement

### **Engagement Calculation Rules:**

1. **Activity Points:**

   - SERVICE attendance: 2 points
   - BIBLE_STUDY attendance: 3 points
   - VOLUNTEER activity: 5 points
   - MINISTRY participation: 4 points

2. **Engagement Score:**
   - Based on last 90 days of activity
   - Weighted by recency (recent activity worth more)
   - Score 0-100 scale
   - > 70 = Highly Engaged, 30-70 = Moderately Engaged, <30 = At Risk

### **Security Rules:**

1. **Authentication:**

   - Passwords must be 8+ characters with mixed case, numbers
   - Sessions expire after 8 hours of inactivity
   - Failed login attempts lock account temporarily

2. **Authorization:**

   - Role-based permissions for all operations
   - Church-specific data isolation
   - Audit logging for all sensitive operations

3. **Data Protection:**
   - Personal data encrypted at rest
   - File uploads scanned and validated
   - CORS properly configured for frontend

---

## 🎯 Calculated Fields & Metrics

### **Member Metrics:**

- **Age** - Calculated from date_of_birth
- **Membership Duration** - Days since join_date
- **Engagement Score** - Based on recent activity points
- **Last Activity Date** - Most recent activity timestamp
- **Total Contributions** - Sum of all activity points

### **Church Metrics:**

- **Total Members** - Count of active members
- **Engagement Rate** - % of members with recent activity
- **Monthly Growth** - New members this month vs last month
- **Average Age** - Mean age of all members
- **Gender Ratio** - Percentage breakdown

### **Dashboard Analytics:**

- **Member Growth Trend** - Monthly new member counts
- **Age Distribution** - Members by age groups
- **Church Performance Rankings** - Sorted by engagement rate
- **At-Risk Members** - Members with low engagement
- **Upcoming Birthdays** - Next 30 days
- **Recent Activity** - Last member additions and updates

---

## ✅ **Phase 1.2 Status: COMPLETED**

**Next Step:** Phase 1.3 - Database Schema Design

---

## 📝 Key Business Logic Insights

1. **Church-Centric Model** - All data flows through church relationships
2. **Engagement-Driven** - Activity tracking is central to value proposition
3. **Audit-Heavy** - Compliance and tracking requirements
4. **Role-Based Security** - Multiple permission levels required
5. **Soft Delete Pattern** - Preserve historical data integrity
6. **Calculated Metrics** - Real-time analytics capabilities needed
7. **Multi-Tenant Architecture** - Churches are isolated data domains
