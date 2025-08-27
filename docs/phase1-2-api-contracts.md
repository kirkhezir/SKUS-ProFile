# Phase 1.2: API Contract Design

## 📋 **IN PROGRESS** 🔄 - API Contract Design

Based on our database schema and frontend requirements, here are the comprehensive API contracts for the MemberHub system:

---

## 🔐 **Authentication & Authorization APIs**

### **Base URL:** `/api/v1/auth`

#### **POST /auth/login**

```json
// Request
{
  "username": "string",
  "password": "string"
}

// Response (200)
{
  "access_token": "string",
  "token_type": "bearer",
  "expires_in": 28800,
  "user": {
    "id": 1,
    "username": "pastor.john",
    "email": "john@church.com",
    "first_name": "John",
    "last_name": "Smith",
    "role": "PASTOR",
    "church": {
      "id": 1,
      "name": "Suphan Buri",
      "location": "Suphan Buri Province"
    },
    "permissions": ["members.read", "members.write", "events.read", "events.write"]
  }
}

// Error (401)
{
  "detail": "Invalid credentials",
  "error_code": "INVALID_CREDENTIALS"
}
```

#### **POST /auth/logout**

```json
// Request (Headers: Authorization: Bearer <token>)
{}

// Response (200)
{
  "message": "Successfully logged out"
}
```

#### **POST /auth/refresh**

```json
// Request (Headers: Authorization: Bearer <token>)
{}

// Response (200)
{
  "access_token": "string",
  "token_type": "bearer",
  "expires_in": 28800
}
```

#### **GET /auth/me**

```json
// Request (Headers: Authorization: Bearer <token>)

// Response (200)
{
  "id": 1,
  "username": "pastor.john",
  "email": "john@church.com",
  "first_name": "John",
  "last_name": "Smith",
  "role": "PASTOR",
  "church": {
    "id": 1,
    "name": "Suphan Buri"
  },
  "last_login": "2025-08-27T10:30:00Z"
}
```

---

## 👥 **Member Management APIs**

### **Base URL:** `/api/v1/members`

#### **GET /members/**

```json
// Query Parameters:
// ?church_id=1&status=ACTIVE&gender=MALE&search=john&page=1&limit=50&sort=first_name&order=asc

// Response (200)
{
  "data": [
    {
      "id": 1,
      "first_name": "Somchai",
      "last_name": "Sukjai",
      "email": "somchai@example.com",
      "phone": "+66812345678",
      "address": "123 Main St, Bangkok",
      "gender": "MALE",
      "date_of_birth": "1990-01-15",
      "age": 35,
      "church": {
        "id": 1,
        "name": "Suphan Buri"
      },
      "status": "ACTIVE",
      "image_url": "/static/members/1.jpg",
      "ministry": "Youth Ministry",
      "join_date": "2025-01-15",
      "engagement_score": 85,
      "last_activity_date": "2025-08-25",
      "created_at": "2025-01-15T09:00:00Z",
      "updated_at": "2025-08-25T14:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 150,
    "pages": 3,
    "has_next": true,
    "has_prev": false
  },
  "filters_applied": {
    "church_id": 1,
    "status": "ACTIVE",
    "search": "john"
  }
}
```

#### **GET /members/{id}**

```json
// Response (200)
{
  "id": 1,
  "first_name": "Somchai",
  "last_name": "Sukjai",
  "email": "somchai@example.com",
  "phone": "+66812345678",
  "address": "123 Main St, Bangkok",
  "gender": "MALE",
  "date_of_birth": "1990-01-15",
  "age": 35,
  "church": {
    "id": 1,
    "name": "Suphan Buri",
    "location": "Suphan Buri Province"
  },
  "status": "ACTIVE",
  "image_url": "/static/members/1.jpg",
  "emergency_contact_name": "Jane Sukjai",
  "emergency_contact_phone": "+66823456789",
  "ministry": "Youth Ministry",
  "notes": "Very active in community outreach",
  "join_date": "2025-01-15",
  "baptism_date": "2025-02-15",
  "engagement_score": 85,
  "total_contributions": 45,
  "last_activity_date": "2025-08-25",
  "activities_summary": {
    "last_30_days": {
      "events_attended": 4,
      "volunteer_hours": 8,
      "points_earned": 15
    }
  },
  "created_at": "2025-01-15T09:00:00Z",
  "updated_at": "2025-08-25T14:30:00Z",
  "created_by": {
    "id": 2,
    "name": "Pastor John"
  }
}

// Error (404)
{
  "detail": "Member not found",
  "error_code": "MEMBER_NOT_FOUND"
}
```

#### **POST /members/**

```json
// Request
{
  "first_name": "Somchai",
  "last_name": "Sukjai",
  "email": "somchai@example.com",
  "phone": "+66812345678",
  "address": "123 Main St, Bangkok",
  "gender": "MALE",
  "date_of_birth": "1990-01-15",
  "church_id": 1,
  "emergency_contact_name": "Jane Sukjai",
  "emergency_contact_phone": "+66823456789",
  "ministry": "Youth Ministry",
  "notes": "New member from community outreach",
  "join_date": "2025-08-27"
}

// Response (201)
{
  "id": 151,
  "first_name": "Somchai",
  "last_name": "Sukjai",
  // ... full member object
  "message": "Member created successfully"
}

// Error (422)
{
  "detail": [
    {
      "field": "email",
      "message": "Email already exists",
      "error_code": "EMAIL_DUPLICATE"
    },
    {
      "field": "date_of_birth",
      "message": "Date of birth cannot be in the future",
      "error_code": "INVALID_DATE"
    }
  ]
}
```

#### **PUT /members/{id}**

```json
// Request (partial update allowed)
{
  "status": "INACTIVE",
  "ministry": "Senior Ministry",
  "notes": "Moved to senior ministry due to age"
}

// Response (200)
{
  "id": 1,
  // ... updated member object
  "message": "Member updated successfully"
}
```

#### **DELETE /members/{id}**

```json
// Response (200) - Soft delete
{
  "message": "Member deleted successfully",
  "id": 1
}
```

#### **POST /members/{id}/upload-image**

```json
// Request (multipart/form-data)
// file: image file (JPG, PNG, max 5MB)

// Response (200)
{
  "image_url": "/static/members/1.jpg",
  "message": "Image uploaded successfully"
}

// Error (413)
{
  "detail": "File too large. Maximum size is 5MB",
  "error_code": "FILE_TOO_LARGE"
}
```

#### **GET /members/export**

```json
// Query Parameters: ?format=csv&church_id=1&status=ACTIVE

// Response (200) - CSV file download
// Content-Type: text/csv
// Content-Disposition: attachment; filename="members_export_20250827.csv"
```

#### **POST /members/bulk-import**

```json
// Request (multipart/form-data)
// file: CSV file with member data

// Response (200)
{
  "imported": 25,
  "errors": 3,
  "error_details": [
    {
      "row": 5,
      "email": "duplicate@email.com",
      "error": "Email already exists"
    }
  ]
}
```

---

## 🏛️ **Church Management APIs**

### **Base URL:** `/api/v1/churches`

#### **GET /churches/**

```json
// Response (200)
{
  "data": [
    {
      "id": 1,
      "name": "Suphan Buri",
      "location": "Suphan Buri Province",
      "address": "123 Church Street, Suphan Buri",
      "phone": "+66123456789",
      "pastor_name": "Pastor John Smith",
      "established_date": "1995-01-15",
      "is_active": true,
      "statistics": {
        "total_members": 150,
        "active_members": 135,
        "engagement_rate": 78.5,
        "new_members_30_days": 5,
        "average_age": 42.3
      }
    }
  ]
}
```

#### **GET /churches/{id}/statistics**

```json
// Response (200)
{
  "church": {
    "id": 1,
    "name": "Suphan Buri"
  },
  "overview": {
    "total_members": 150,
    "active_members": 135,
    "inactive_members": 15,
    "visitors": 8,
    "engagement_rate": 78.5,
    "average_age": 42.3
  },
  "demographics": {
    "gender_distribution": {
      "male": 75,
      "female": 75
    },
    "age_groups": {
      "18-25": 25,
      "26-35": 40,
      "36-45": 35,
      "46+": 50
    }
  },
  "growth": {
    "new_members_30_days": 5,
    "new_members_90_days": 12,
    "growth_rate_monthly": 3.5,
    "growth_trend": [
      { "month": "2025-06", "new_members": 3 },
      { "month": "2025-07", "new_members": 4 },
      { "month": "2025-08", "new_members": 5 }
    ]
  },
  "engagement": {
    "highly_engaged": 45,
    "moderately_engaged": 65,
    "at_risk": 25,
    "recent_activity_summary": {
      "events_this_month": 8,
      "total_attendance": 320,
      "volunteer_hours": 156
    }
  }
}
```

---

## 📅 **Event Management APIs**

### **Base URL:** `/api/v1/events`

#### **GET /events/**

```json
// Query Parameters: ?church_id=1&type=SERVICE&start_date=2025-08-01&end_date=2025-08-31

// Response (200)
{
  "data": [
    {
      "id": 1,
      "name": "Sunday Morning Service",
      "description": "Weekly worship service",
      "event_type": "SERVICE",
      "church": {
        "id": 1,
        "name": "Suphan Buri"
      },
      "start_datetime": "2025-08-27T09:00:00Z",
      "end_datetime": "2025-08-27T11:00:00Z",
      "location": "Main Sanctuary",
      "max_participants": null,
      "is_recurring": true,
      "attendance_count": 85,
      "is_active": true,
      "created_by": {
        "id": 2,
        "name": "Pastor John"
      }
    }
  ]
}
```

#### **POST /events/**

```json
// Request
{
  "name": "Youth Bible Study",
  "description": "Weekly Bible study for young adults",
  "event_type": "BIBLE_STUDY",
  "church_id": 1,
  "start_datetime": "2025-08-28T19:00:00Z",
  "end_datetime": "2025-08-28T20:30:00Z",
  "location": "Youth Room",
  "max_participants": 30,
  "is_recurring": true,
  "recurrence_pattern": {
    "type": "weekly",
    "interval": 1,
    "day_of_week": "wednesday",
    "end_date": "2025-12-31"
  }
}

// Response (201)
{
  "id": 15,
  // ... full event object
  "message": "Event created successfully"
}
```

#### **POST /events/{id}/attendance**

```json
// Request - Record attendance for multiple members
{
  "attendees": [
    {
      "member_id": 1,
      "attendance_status": "PRESENT",
      "check_in_time": "2025-08-27T09:05:00Z"
    },
    {
      "member_id": 2,
      "attendance_status": "LATE",
      "check_in_time": "2025-08-27T09:15:00Z"
    }
  ]
}

// Response (201)
{
  "recorded": 2,
  "event": {
    "id": 1,
    "name": "Sunday Morning Service"
  },
  "attendance_summary": {
    "present": 85,
    "late": 8,
    "absent": 12,
    "total_registered": 105
  }
}
```

#### **GET /events/{id}/attendance**

```json
// Response (200)
{
  "event": {
    "id": 1,
    "name": "Sunday Morning Service",
    "start_datetime": "2025-08-27T09:00:00Z"
  },
  "attendance": [
    {
      "member": {
        "id": 1,
        "first_name": "Somchai",
        "last_name": "Sukjai"
      },
      "attendance_status": "PRESENT",
      "check_in_time": "2025-08-27T09:05:00Z",
      "notes": "Helped with setup"
    }
  ],
  "summary": {
    "present": 85,
    "late": 8,
    "absent": 12,
    "total_registered": 105,
    "attendance_rate": 88.6
  }
}
```

---

## 📊 **Analytics & Reporting APIs**

### **Base URL:** `/api/v1/analytics`

#### **GET /analytics/dashboard**

```json
// Query Parameters: ?church_id=1&period=30d

// Response (200)
{
  "overview": {
    "total_members": 150,
    "active_members": 135,
    "engagement_score": 78.5,
    "monthly_growth_rate": 3.5
  },
  "growth_trend": {
    "labels": ["Jun 2025", "Jul 2025", "Aug 2025"],
    "data": [3, 4, 5]
  },
  "demographics": {
    "gender_ratio": {
      "male": 75,
      "female": 75
    },
    "age_distribution": {
      "18-25": 25,
      "26-35": 40,
      "36-45": 35,
      "46+": 50
    }
  },
  "church_performance": [
    {
      "church": {
        "id": 1,
        "name": "Suphan Buri"
      },
      "total_members": 150,
      "active_members": 135,
      "engagement_rate": 78.5,
      "new_members_30_days": 5,
      "rank": 1
    }
  ],
  "priority_actions": {
    "at_risk_members": 15,
    "incomplete_profiles": 8,
    "needs_welcome": 3,
    "upcoming_birthdays": 5
  },
  "recent_activity": [
    {
      "member": {
        "id": 150,
        "first_name": "New",
        "last_name": "Member"
      },
      "action": "joined",
      "date": "2025-08-25T10:00:00Z"
    }
  ]
}
```

#### **GET /analytics/member-engagement**

```json
// Response (200)
{
  "engagement_distribution": {
    "highly_engaged": {
      "count": 45,
      "percentage": 30.0,
      "criteria": "Score 70+"
    },
    "moderately_engaged": {
      "count": 65,
      "percentage": 43.3,
      "criteria": "Score 30-69"
    },
    "at_risk": {
      "count": 25,
      "percentage": 16.7,
      "criteria": "Score <30"
    },
    "inactive": {
      "count": 15,
      "percentage": 10.0,
      "criteria": "No recent activity"
    }
  },
  "engagement_trends": {
    "labels": ["Week 1", "Week 2", "Week 3", "Week 4"],
    "highly_engaged": [42, 44, 43, 45],
    "at_risk": [28, 26, 27, 25]
  },
  "top_contributors": [
    {
      "member": {
        "id": 1,
        "first_name": "Somchai",
        "last_name": "Sukjai"
      },
      "engagement_score": 95,
      "total_points": 150,
      "last_activity": "2025-08-26T14:00:00Z"
    }
  ]
}
```

#### **GET /analytics/church-comparison**

```json
// Response (200)
{
  "comparison_metrics": [
    {
      "church": {
        "id": 1,
        "name": "Suphan Buri"
      },
      "total_members": 150,
      "engagement_rate": 78.5,
      "growth_rate_30d": 3.5,
      "average_age": 42.3,
      "gender_ratio": { "male": 50, "female": 50 },
      "rank": 1
    }
  ],
  "benchmark_metrics": {
    "average_engagement_rate": 72.3,
    "average_growth_rate": 2.8,
    "total_network_members": 480
  }
}
```

---

## 🔍 **Search & Filter APIs**

### **Base URL:** `/api/v1/search`

#### **GET /search/members**

```json
// Query Parameters: ?q=john&church_id=1&filters={"status":["ACTIVE"],"age_range":[25,45]}

// Response (200)
{
  "query": "john",
  "results": [
    {
      "id": 1,
      "first_name": "John",
      "last_name": "Doe",
      "email": "john.doe@example.com",
      "church": { "id": 1, "name": "Suphan Buri" },
      "status": "ACTIVE",
      "relevance_score": 0.95
    }
  ],
  "total_results": 1,
  "search_time_ms": 15
}
```

---

## 📋 **Error Response Standards**

### **Common Error Codes:**

```json
// 400 Bad Request
{
  "detail": "Invalid request format",
  "error_code": "BAD_REQUEST",
  "fields": ["field_name"]
}

// 401 Unauthorized
{
  "detail": "Authentication required",
  "error_code": "AUTHENTICATION_REQUIRED"
}

// 403 Forbidden
{
  "detail": "Insufficient permissions",
  "error_code": "INSUFFICIENT_PERMISSIONS",
  "required_permission": "members.write"
}

// 404 Not Found
{
  "detail": "Resource not found",
  "error_code": "RESOURCE_NOT_FOUND",
  "resource_type": "member",
  "resource_id": 999
}

// 422 Validation Error
{
  "detail": "Validation failed",
  "error_code": "VALIDATION_ERROR",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format",
      "code": "INVALID_FORMAT"
    }
  ]
}

// 429 Rate Limited
{
  "detail": "Rate limit exceeded",
  "error_code": "RATE_LIMIT_EXCEEDED",
  "retry_after": 60
}

// 500 Internal Server Error
{
  "detail": "Internal server error",
  "error_code": "INTERNAL_ERROR",
  "trace_id": "abc123-def456"
}
```

---

## 🔒 **Authentication & Authorization**

### **JWT Token Format:**

```json
{
  "sub": "user_id",
  "username": "pastor.john",
  "role": "PASTOR",
  "church_id": 1,
  "permissions": ["members.read", "members.write"],
  "exp": 1635724800,
  "iat": 1635696000
}
```

### **Required Headers:**

```
Authorization: Bearer <jwt_token>
Content-Type: application/json
Accept: application/json
```

### **Permission System:**

- **SUPER_ADMIN**: All permissions, all churches
- **CHURCH_ADMIN**: All permissions for assigned church
- **PASTOR**: Read/write members, events for assigned church
- **STAFF**: Read-only access for assigned church

---

## 📊 **Pagination Standards**

### **Request Parameters:**

- `page`: Page number (default: 1)
- `limit`: Items per page (default: 50, max: 100)
- `sort`: Field to sort by (default: "id")
- `order`: Sort order - "asc" or "desc" (default: "asc")

### **Response Format:**

```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 150,
    "pages": 3,
    "has_next": true,
    "has_prev": false
  }
}
```

---

## ✅ **Phase 1.2 Status: COMPLETED**

**Next Step:** Phase 1.4 - Backend Core Implementation

---

## 📋 **API Summary**

- **5 Main API Groups**: Auth, Members, Churches, Events, Analytics
- **25+ Endpoints**: Complete CRUD operations with advanced features
- **Standardized Responses**: Consistent error handling and pagination
- **Role-Based Security**: Church-isolated permissions
- **RESTful Design**: Following REST best practices
- **Analytics Ready**: All dashboard requirements covered
- **Frontend Compatible**: Matches existing Dashboard.jsx expectations
