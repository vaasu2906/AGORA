// src/App.jsx
import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";

import Navbar from "./components/Navbar";
import Login from "./components/Login";
import Register from "./components/Register";
import Herosection from "./components/Herosection";
import Features from "./components/Features";
import How from "./components/How";
import EventsLanding from "./components/Events";
import Faq from "./components/Faq";
import FaqHeader from "./components/FaqHeader";
import Footer from "./components/Footer";
import ScoreCard from "./components/ScoreCard";
import BG from "./assets/bg.jpg";

/* TABBYCAT */
import Tabbycat from "./Tabbycat/App";

/* USER DASHBOARD */
import DashboardLayout from "./dashboard/User_Dashboard/DashboardLayout";
import Overview from "./dashboard/User_Dashboard/pages/Overview";
import Blogs from "./dashboard/User_Dashboard/pages/Blogs";
import SingleBlog from "./dashboard/User_Dashboard/pages/SingleBlog";
import MyBlogs from "./dashboard/User_Dashboard/pages/MyBlogs";
import Events from "./dashboard/User_Dashboard/pages/Events";
import Settings from "./dashboard/User_Dashboard/pages/Settings";
import Analytics from "./dashboard/User_Dashboard/pages/Analytics";
import Help from "./dashboard/User_Dashboard/pages/Help";
import SingleEvent from "./dashboard/User_Dashboard/pages/SingleEvent";
import UserMeetings from "./dashboard/User_Dashboard/pages/Meetings";
import AIPractice from "./dashboard/User_Dashboard/pages/AIPractice";

/* ADMIN DASHBOARD */
import AdminLayout from "./dashboard/Admin_Dashboard/AdminLayout";
import AdminDashboard from "./dashboard/Admin_Dashboard/Pages/AdminDashboard";
import ManageBlogs from "./dashboard/Admin_Dashboard/Pages/ManageBlogs";
import BlogReview from "./dashboard/Admin_Dashboard/Pages/BlogReview";
import ManageUsers from "./dashboard/Admin_Dashboard/Pages/ManageUsers";
import CreateEvent from "./dashboard/Admin_Dashboard/Pages/CreateEvent";
import ManageEvents from "./dashboard/Admin_Dashboard/Pages/ManageEvents";
import CreateMeeting from "./dashboard/Admin_Dashboard/Pages/CreateMeeting";
import ManageMeetings from "./dashboard/Admin_Dashboard/Pages/ManageMeetings";
import ActiveMeeting from "./dashboard/Admin_Dashboard/Pages/ActiveMeeting";

import ProtectedRoute from "./components/ProtectedRoute";
import { getStoredUser } from "./lib/api";

function App() {
  const [user, setUser] = useState(() => getStoredUser());

  const refreshUser = () => {
    setUser(getStoredUser());
  };

  useEffect(() => {
    window.addEventListener("storage", refreshUser);
    window.addEventListener("local-storage-update", refreshUser);

    return () => {
      window.removeEventListener("storage", refreshUser);
      window.removeEventListener("local-storage-update", refreshUser);
    };
  }, []);

  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      setScrollProgress(total > 0 ? Math.min(100, (window.scrollY / total) * 100) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {scrollProgress > 0 && (
        <div
          aria-hidden="true"
          className="fixed top-0 left-0 h-[3px] bg-gradient-to-r from-[#a82a33] via-purple-500 to-indigo-500 z-[9999] pointer-events-none transition-[width] duration-75"
          style={{ width: `${scrollProgress}%` }}
        />
      )}

      <Routes>

        {/* AUTH */}
        <Route
          path="/login"
          element={
            !user ? (
              <Login />
            ) : user.role === "admin" ? (
              <Navigate to="/admin" replace />
            ) : (
              <Navigate to="/dashboard" replace />
            )
          }
        />

        <Route
          path="/register"
          element={
            !user ? (
              <Register />
            ) : user.role === "admin" ? (
              <Navigate to="/admin" replace />
            ) : (
              <Navigate to="/dashboard" replace />
            )
          }
        />

        {/* TABBYCAT */}
        <Route path="/score-dashboard/*" element={<Tabbycat />} />

        {/* ACTIVE MEETING */}
        <Route
          path="/active-meeting/:channelName"
          element={
            <ProtectedRoute role="user">
              <ActiveMeeting />
            </ProtectedRoute>
          }
        />

        {/* USER DASHBOARD */}
        <Route
          path="/dashboard/*"
          element={
            <ProtectedRoute role="user">
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Overview />} />
          <Route path="blogs" element={<Blogs />} />
          <Route path="blogs/:id" element={<SingleBlog />} />
          <Route path="myblogs" element={<MyBlogs />} />
          <Route path="events" element={<Events />} />
          <Route path="events/:id" element={<SingleEvent />} />
          <Route path="meetings" element={<UserMeetings />} />
          <Route path="ai-practice" element={<AIPractice />} />
          <Route path="settings" element={<Settings />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="help" element={<Help />} />
        </Route>

        {/* ADMIN DASHBOARD */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute role="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />

          <Route path="blogs" element={<Outlet />}>
            <Route index element={<ManageBlogs />} />
            <Route path=":id" element={<BlogReview />} />
          </Route>

          <Route path="users" element={<ManageUsers />} />
          <Route path="create-event" element={<CreateEvent />} />
          <Route path="manage-events" element={<ManageEvents />} />
          <Route path="schedule-briefing" element={<CreateMeeting />} />
          <Route path="active-briefings" element={<ManageMeetings />} />
        </Route>

        {/* LANDING PAGE */}
        <Route
          path="/"
          element={
            <div
              className="min-h-screen bg-cover bg-center relative"
              style={{ backgroundImage: `url(${BG})` }}
            >
              <div className="absolute inset-0 bg-white/70"></div>

              <div className="relative z-10">
                <Navbar />
                <div className="max-w-7xl mx-auto pt-20 px-6">
                  <Herosection />
                  <Features />
                  <How />
                  <EventsLanding />
                  <ScoreCard />
                  <FaqHeader />
                  <Faq />
                  <Footer />
                </div>
              </div>
            </div>
          }
        />

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </>
  );
}

export default App;