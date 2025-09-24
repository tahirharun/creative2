import React, { useState, useEffect } from "react";
import Login from "./components/Login";
import Signup from "./components/Signup";
import AdminDashboard from "./components/AdminDashboard";
import TeacherDashboard from "./components/TeacherDashboard";
import StudentDashboard from "./components/StudentDashboard";

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [showSignup, setShowSignup] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [courses, setCourses] = useState(["Art", "Graphic Design", "Drama"]);
  const [announcements, setAnnouncements] = useState([]);
  const [messages, setMessages] = useState([]);

  // Load users from localStorage
  useEffect(() => {
    const storedUsers = JSON.parse(localStorage.getItem("users")) || [];
    setAllUsers(storedUsers);
  }, []);

  // Save users to localStorage
  useEffect(() => {
    localStorage.setItem("users", JSON.stringify(allUsers));
  }, [allUsers]);

  // ===== Auth =====
  const handleLogin = ({ email, password }, role) => {
    if (email === "admin@gmail.com" && password === "Admin321") {
      setCurrentUser({ email, role: "admin", name: "Admin" });
      return;
    }
    const user = allUsers.find(
      (u) => u.email === email && u.password === password && u.role === role
    );
    if (user) setCurrentUser(user);
    else alert("Invalid credentials");
  };

  const handleSignup = ({ name, email, password }, role) => {
    const newUser = { name, email, password, role, enrolledCourses: [] };
    setAllUsers([...allUsers, newUser]);
    setCurrentUser(newUser);
  };

  // ===== Logout =====
  const handleLogout = () => {
    setCurrentUser(null);
    setShowSignup(false);
  };

  // ===== Courses =====
  const addCourse = (course) => {
    if (!course.trim()) return;
    setCourses([...courses, course]);
  };

  const removeCourse = (index) => {
    setCourses(courses.filter((_, i) => i !== index));
  };

  // ===== Enroll course for student =====
  const enrollCourse = (course) => {
    if (!currentUser || currentUser.role !== "student") return;

    setAllUsers(allUsers.map(u => 
      u.email === currentUser.email
        ? { ...u, enrolledCourses: [...(u.enrolledCourses || []), course] }
        : u
    ));

    // Update currentUser state
    setCurrentUser(prev => ({
      ...prev,
      enrolledCourses: [...(prev.enrolledCourses || []), course]
    }));
  };

  // ===== Routing =====
  if (!currentUser) {
    return showSignup ? (
      <Signup onSignup={handleSignup} switchToLogin={() => setShowSignup(false)} />
    ) : (
      <Login onLogin={handleLogin} switchToSignup={() => setShowSignup(true)} />
    );
  }

  switch (currentUser.role) {
    case "admin":
      return (
        <AdminDashboard
          user={currentUser}
          handleLogout={handleLogout}
          users={allUsers}
          courses={courses}
          addCourse={addCourse}
          removeCourse={removeCourse}
          announcements={announcements}
          setAnnouncements={setAnnouncements}
          messages={messages}
          setMessages={setMessages}
        />
      );
    case "teacher":
      return (
        <TeacherDashboard
          user={currentUser}
          handleLogout={handleLogout}
          allUsers={allUsers}
          courses={courses}
          addCourse={addCourse}
          removeCourse={removeCourse}
          announcements={announcements}
          addAnnouncement={(a) => setAnnouncements([...announcements, a])}
          messages={messages}
          addMessage={(m) => setMessages([...messages, m])}
        />
      );
    case "student":
      return (
        <StudentDashboard
          user={currentUser}
          handleLogout={handleLogout}
          courses={courses}
          enrolledCourses={currentUser.enrolledCourses || []}
          enrollCourse={enrollCourse}
          announcements={announcements}
          messages={messages}
          addMessage={(m) => setMessages([...messages, m])}
        />
      );
    default:
      return null;
  }
}

export default App;
