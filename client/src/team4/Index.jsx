'use client';
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./Layout";
import { AuthProvider, ProtectedRoute } from "./utils/AuthContext";
import { ROLES } from "./utils/constants";

import Home from "./Namuun/Home";
import Register from "./Namuun/Register";
import Login from "./Namuun/Login";
import ForgotPassword from "./Namuun/ForgotPass";
import ResetPassword from "./Namuun/ResetPassword";
import SchoolSelect from "./Namuun/SchoolSelect";

import Dashboard from "./Anujin/Dashboard";
import Profile from "./Anujin/Profile";
import ChangePassword from "./Anujin/ChangePassword";

import GroupList from "./Babu/GroupList";
import MemberList from "./Babu/MemberList";
import Report from "./Babu/Report";

import UserList from "./Enhjin/UserList";
import UserEdit from "./Enhjin/UserEdit";
import UserCreate from "./Enhjin/UserCreate";
import UserView from "./Enhjin/UserView";

import RoleList from "./Enhjin/RoleList";
import RoleCreate from "./Enhjin/RoleCreate";
import RoleEdit from "./Enhjin/RoleEdit";

import CourseUsers from "./Munkhzaya/CourseUsers";
import CourseUserEdit from "./Munkhzaya/CourseIdUserEdit";
import CourseUserSearch from "./Munkhzaya/CourseUserSearch";
import CourseUserReport from "./Munkhzaya/CourseUserReport";

// Who can see what:
//   Admin-only        → user / role management (Enhjin)
//   Admin + Teacher   → course-level management (Babu / Munkhzaya)
//   Any authenticated → dashboard & profile (Anujin)
const STAFF = [ROLES.ADMIN, ROLES.TEACHER];
const ADMIN_ONLY = ROLES.ADMIN;

const Index = () => {
  return (
    <AuthProvider>
      <Routes>
        {/* Public */}
        <Route path="" element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgotpassword" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />

        {/* Logged-in, but school not yet chosen — skip the school check here */}
        <Route
          path="schools/current"
          element={
            <ProtectedRoute skipSchoolCheck>
              <SchoolSelect />
            </ProtectedRoute>
          }
        />

        {/* Everything below requires a user AND a selected school */}
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          {/* Any role */}
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="profile/change-password" element={<ChangePassword />} />

          {/* Admin + Teacher — Babu */}
          <Route
            path="courses/:course_id/groups"
            element={
              <ProtectedRoute role={STAFF}>
                <GroupList />
              </ProtectedRoute>
            }
          />
          <Route
            path="courses/:course_id/groups/:group_id/users"
            element={
              <ProtectedRoute role={STAFF}>
                <MemberList />
              </ProtectedRoute>
            }
          />
          <Route
            path="courses/:course_id/report"
            element={
              <ProtectedRoute role={STAFF}>
                <Report />
              </ProtectedRoute>
            }
          />

          {/* Admin-only — Enhjin */}
          <Route
            path="users"
            element={
              <ProtectedRoute role={ADMIN_ONLY}>
                <UserList />
              </ProtectedRoute>
            }
          />
          <Route
            path="users/create"
            element={
              <ProtectedRoute role={ADMIN_ONLY}>
                <UserCreate />
              </ProtectedRoute>
            }
          />
          <Route
            path="users/:id"
            element={
              <ProtectedRoute role={ADMIN_ONLY}>
                <UserView />
              </ProtectedRoute>
            }
          />
          <Route
            path="users/:id/edit"
            element={
              <ProtectedRoute role={ADMIN_ONLY}>
                <UserEdit />
              </ProtectedRoute>
            }
          />
          <Route
            path="roles"
            element={
              <ProtectedRoute role={ADMIN_ONLY}>
                <RoleList />
              </ProtectedRoute>
            }
          />
          <Route
            path="roles/create"
            element={
              <ProtectedRoute role={ADMIN_ONLY}>
                <RoleCreate />
              </ProtectedRoute>
            }
          />
          <Route
            path="roles/:id/edit"
            element={
              <ProtectedRoute role={ADMIN_ONLY}>
                <RoleEdit />
              </ProtectedRoute>
            }
          />

          {/* Admin + Teacher — Munkhzaya */}
          <Route
            path="courses/:course_id/users"
            element={
              <ProtectedRoute role={STAFF}>
                <CourseUsers />
              </ProtectedRoute>
            }
          />
          <Route
            path="courses/:course_id/users/search"
            element={
              <ProtectedRoute role={STAFF}>
                <CourseUserSearch />
              </ProtectedRoute>
            }
          />
          <Route
            path="courses/:course_id/users/add"
            element={
              <ProtectedRoute role={STAFF}>
                <CourseUserEdit />
              </ProtectedRoute>
            }
          />
          <Route
            path="courses/:course_id/users/edit"
            element={
              <ProtectedRoute role={STAFF}>
                <CourseUserEdit />
              </ProtectedRoute>
            }
          />
          <Route
            path="courses/:course_id/CourseUserReport"
            element={
              <ProtectedRoute role={STAFF}>
                <CourseUserReport />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
};

export default Index;
