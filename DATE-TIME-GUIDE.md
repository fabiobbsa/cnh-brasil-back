# 📅 Date & Time Handling Guide

## 🎯 Overview

This guide explains how to properly handle dates and times in the Auto-Rota application to avoid Prisma validation errors.

## ⚠️ Common Issues

### Issue 1: Date String vs DateTime
**Error:** `Invalid value for argument dateOfBirth: premature end of input. Expected ISO-8601 DateTime`

**Cause:** Frontend sends `"1990-01-15"` but Prisma expects `DateTime` (full ISO-8601 format)

**Solution:** Convert string to Date object before passing to Prisma

## 🗃️ Prisma Field Types

### 1. `DateTime` (Full Date + Time)
Fields without `@db.Date` or `@db.Time` decorators.

**Examples:**
- `User.dateOfBirth`
- `User.createdAt`
- `InstructorCredential.cnhExpiryDate`

**Frontend Format:** `"1990-01-15"` or `"2024-01-15T10:30:00Z"`

**Backend Conversion:**
```typescript
dateOfBirth: new Date(registerDto.dateOfBirth)
```

### 2. `@db.Date` (Date Only, No Time)
Fields with `@db.Date` decorator - PostgreSQL DATE type.

**Examples:**
- `Lesson.scheduledDate`
- `InstructorAvailability.date`
- `RenachRecord.lessonDate`

**Frontend Format:** `"2024-12-25"`

**Backend Conversion:**
```typescript
import { parseDateString } from '@/common/utils/date.utils';

scheduledDate: parseDateString(dto.scheduledDate)
```

### 3. `@db.Time` (Time Only, No Date)
Fields with `@db.Time` decorator - PostgreSQL TIME type.

**Examples:**
- `Instructor.workingHoursStart`
- `Instructor.workingHoursEnd`
- `Lesson.scheduledStartTime`
- `Lesson.scheduledEndTime`
- `InstructorAvailability.startTime`
- `InstructorAvailability.endTime`

**Frontend Format:** `"14:30"` or `"14:30:00"`

**Backend Conversion:**
```typescript
import { parseTimeString } from '@/common/utils/date.utils';

scheduledStartTime: parseTimeString(dto.scheduledStartTime)
```

## 📝 Implementation Examples

### Example 1: User Registration (Fixed ✅)
```typescript
// auth.service.ts
async register(registerDto: RegisterDto) {
  const { password, dateOfBirth, ...userData } = registerDto;
  
  const user = await this.usersService.create({
    ...userData,
    passwordHash: await bcrypt.hash(password, 10),
    dateOfBirth: new Date(dateOfBirth), // Convert string to Date
  });
}
```

### Example 2: Create Lesson (TODO ⚠️)
```typescript
// lessons.service.ts
async create(createLessonDto: CreateLessonDto) {
  const lesson = await this.prisma.lesson.create({
    data: {
      ...createLessonDto,
      scheduledDate: parseDateString(createLessonDto.scheduledDate),
      scheduledStartTime: parseTimeString(createLessonDto.scheduledStartTime),
      scheduledEndTime: parseTimeString(createLessonDto.scheduledEndTime),
    },
  });
}
```

### Example 3: Instructor Availability (TODO ⚠️)
```typescript
// instructors.service.ts
async createAvailability(dto: CreateAvailabilityDto) {
  return this.prisma.instructorAvailability.create({
    data: {
      ...dto,
      date: parseDateString(dto.date),
      startTime: parseTimeString(dto.startTime),
      endTime: parseTimeString(dto.endTime),
    },
  });
}
```

## 🔍 All Date/Time Fields Reference

### User Model
- ✅ `dateOfBirth: DateTime` - **FIXED**
- `createdAt: DateTime`
- `updatedAt: DateTime`
- `deletedAt: DateTime?`
- `lastLoginAt: DateTime?`

### Instructor Model
- ⚠️ `workingHoursStart: DateTime @db.Time()` - **TODO**
- ⚠️ `workingHoursEnd: DateTime @db.Time()` - **TODO**
- `verifiedAt: DateTime?`

### InstructorCredential Model
- ⚠️ `cnhExpiryDate: DateTime` - **TODO**
- ⚠️ `detranCredentialExpiry: DateTime` - **TODO**
- ⚠️ `formationCourseDate: DateTime?` - **TODO**
- ⚠️ `criminalRecordDate: DateTime?` - **TODO**
- `submittedAt: DateTime?`
- `reviewedAt: DateTime?`
- `approvedAt: DateTime?`
- `expiresAt: DateTime?`

### InstructorAvailability Model
- ⚠️ `date: DateTime @db.Date` - **TODO**
- ⚠️ `startTime: DateTime @db.Time()` - **TODO**
- ⚠️ `endTime: DateTime @db.Time()` - **TODO**
- ⚠️ `recurrenceEndDate: DateTime? @db.Date` - **TODO**

### Lesson Model
- ⚠️ `scheduledDate: DateTime @db.Date` - **TODO**
- ⚠️ `scheduledStartTime: DateTime @db.Time()` - **TODO**
- ⚠️ `scheduledEndTime: DateTime @db.Time()` - **TODO**
- `actualStartTime: DateTime?`
- `actualEndTime: DateTime?`
- `cancelledAt: DateTime?`
- `renachRegistrationDate: DateTime?`

### RenachRecord Model
- ⚠️ `lessonDate: DateTime @db.Date` - **TODO**
- `lastAttemptAt: DateTime?`
- `sentAt: DateTime?`
- `registeredAt: DateTime?`

### Payment Model
- `paidAt: DateTime?`
- `refundedAt: DateTime?`
- `expiresAt: DateTime?`
- `transferDate: DateTime?`

## 🛠️ Utility Functions

Location: `/src/common/utils/date.utils.ts`

### `parseDateString(dateString: string): Date`
Converts `"YYYY-MM-DD"` to Date object for `@db.Date` fields.

### `parseTimeString(timeString: string): Date`
Converts `"HH:MM"` or `"HH:MM:SS"` to Date object for `@db.Time` fields.

### `parseDateTimeString(dateTimeString: string): Date`
Converts ISO-8601 string to Date object for `DateTime` fields.

### `formatDateOnly(date: Date): string`
Converts Date to `"YYYY-MM-DD"` string.

### `formatTimeOnly(date: Date): string`
Converts Date to `"HH:MM:SS"` string.

## ✅ Best Practices

1. **Always validate date strings in DTOs** using `@IsDateString()` or `@Matches()`
2. **Convert dates in service layer** before passing to Prisma
3. **Use utility functions** for consistency
4. **Test with different timezones** to ensure proper handling
5. **Document expected formats** in API documentation (Swagger)

## 🚨 Action Items

### High Priority (User-Facing Features)
- [ ] Create `CreateLessonDto` with date/time validation
- [ ] Update `lessons.service.ts` to handle date/time conversions
- [ ] Create instructor availability DTOs and conversions

### Medium Priority (Admin Features)
- [ ] Create instructor credential DTOs
- [ ] Handle credential expiry date conversions

### Low Priority (Internal)
- [ ] Ensure all timestamp fields work correctly
- [ ] Add timezone handling if needed

## 📚 References

- [Prisma Date and Time](https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/date-and-time)
- [class-validator Date Decorators](https://github.com/typestack/class-validator#validation-decorators)
- [JavaScript Date API](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date)
