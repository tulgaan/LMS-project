export const STORAGE_KEYS = {
  ACCESS_TOKEN: "access_token",
  REFRESH_TOKEN: "refresh_token",
  USER: "user",
  SCHOOL: "school",
  ROLE: "role",
};

// Legacy keys used by feature pages we cannot modify
// (Anujin/, Babu/, Enhjin/, Munkhzaya/). We write these in parallel
// with the new keys so those pages continue to work unchanged.
export const LEGACY_KEYS = {
  ACCESS_TOKEN: "accessToken",
  SCHOOL_ID: "selectedSchoolId",
  SCHOOL_NAME: "selectedSchoolName",
  USER_ROLE: "userRole",
};

export const ROLES = {
  ADMIN: 10,
  TEACHER: 20,
  STUDENT: 30,
};

export const SESSION_EXPIRED_EVENT = "t4:session-expired";
