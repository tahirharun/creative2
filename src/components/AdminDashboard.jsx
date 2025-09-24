import React, { useState, useEffect } from "react";
import CourseManager from "./CourseManager";
import { db } from "../firebase";
import { collection, addDoc, query, where, onSnapshot, serverTimestamp, updateDoc, doc, orderBy } from "firebase/firestore";

function AdminDashboard({ user, handleLogout, users, setUsers, courses, addCourse, removeCourse }) {
  const [activeView, setActiveView] = useState("");
  const [newAnnouncement, setNewAnnouncement] = useState("");
  const [announcements, setAnnouncements] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [aiInsights, setAIInsights] = useState("");

  const teachers = users.filter(u => u.role === "teacher");
  const students = users.filter(u => u.role === "student");

  // Real-time announcements
  useEffect(() => {
    const annRef = collection(db, "announcements");
    const q = query(annRef, orderBy("timestamp", "asc"));
    const unsubscribe = onSnapshot(q, snapshot => {
      const ann = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAnnouncements(ann);
    });
    return () => unsubscribe();
  }, []);

  // Real-time messages
  useEffect(() => {
    const msgRef = collection(db, "messages");
    const q = query(msgRef, where("recipientRole", "==", "admin"), orderBy("timestamp", "asc"));
    const unsubscribe = onSnapshot(q, snapshot => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(msgs);
    });
    return () => unsubscribe();
  }, []);

  // AI Insights placeholder function
  const fetchAIInsights = async () => {
    if (!students.length) return;
    try {
      const response = await fetch("/api/ai-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ students }),
      });
      const data = await response.json();
      setAIInsights(data.insights);
    } catch (err) {
      console.error(err);
      setAIInsights("Failed to load AI insights.");
    }
  };

  const handleAddAnnouncement = async () => {
    if (!newAnnouncement.trim()) return;
    await addDoc(collection(db, "announcements"), {
      sender: user.name || user.email,
      text: newAnnouncement,
      timestamp: serverTimestamp()
    });
    setNewAnnouncement("");
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    await addDoc(collection(db, "messages"), {
      sender: user.name || user.email,
      recipientRole: "student",
      text: newMessage,
      reply: "",
      timestamp: serverTimestamp()
    });
    setNewMessage("");
  };

  const handleReply = async (messageId, replyText) => {
    if (!replyText.trim()) return;
    const messageRef = doc(db, "messages", messageId);
    await updateDoc(messageRef, { reply: replyText });
  };

  const handleRemoveStudent = (email) => {
    if (!window.confirm("Remove this student?")) return;
    setUsers(users.filter(u => !(u.email === email && u.role === "student")));
  };

  const handleRemoveTeacher = (email) => {
    if (!window.confirm("Remove this teacher?")) return;
    setUsers(users.filter(u => !(u.email === email && u.role === "teacher")));
  };

  return (
    <div className="dashboard teacher-style-dashboard" style={{ position: "relative", minHeight: "100vh" }}>
      {/* Top-right buttons */}
      <div style={{
        position: "fixed",
        top: "15px",
        right: "15px",
        display: "flex",
        gap: "10px",
        zIndex: 9999
      }}>
        {activeView && <button className="btn back-btn" onClick={() => setActiveView("")}>Back</button>}
        <button className="btn logout-btn" onClick={handleLogout}>Logout</button>
      </div>

      <h1>Admin Dashboard</h1>
      <p>Welcome, {user.name || user.email}</p>

      {!activeView ? (
        <div className="dashboard-main teacher-style-cards">
          <div className="card" onClick={() => setActiveView("courses")}>
            <h2>Manage Courses</h2>
            <p>View, add, or edit courses</p>
          </div>
          <div className="card" onClick={() => setActiveView("teachers")}>
            <h2>Active Teachers</h2>
            <p>{teachers.length} currently active</p>
          </div>
          <div className="card" onClick={() => setActiveView("students")}>
            <h2>Active Students</h2>
            <p>{students.length} currently active</p>
          </div>
          <div className="card" onClick={() => setActiveView("announcements")}>
            <h2>Post Announcements</h2>
            <p>Share messages with all users</p>
          </div>
          <div className="card" onClick={() => setActiveView("messages")}>
            <h2>Messages</h2>
            <p>Communicate with students</p>
          </div>
          <div className="card" onClick={fetchAIInsights}>
            <h2>AI Insights</h2>
            <p>Analyze student activity</p>
          </div>
        </div>
      ) : activeView === "courses" ? (
        <CourseManager courses={courses} addCourse={addCourse} removeCourse={removeCourse} role="admin" />
      ) : activeView === "teachers" ? (
        <div className="dashboard-main teacher-style-cards">
          {teachers.map(t => (
            <div key={t.email} className="card">
              <h3>{t.name || t.email}</h3>
              <p>Role: {t.role}</p>
              <button className="btn delete-btn" onClick={() => handleRemoveTeacher(t.email)}>Remove</button>
            </div>
          ))}
        </div>
      ) : activeView === "students" ? (
        <div className="dashboard-main teacher-style-cards">
          {students.map(s => (
            <div key={s.email} className="card">
              <h3>{s.name || s.email}</h3>
              <p>Role: {s.role}</p>
              <button className="btn delete-btn" onClick={() => handleRemoveStudent(s.email)}>Remove</button>
            </div>
          ))}
        </div>
      ) : activeView === "announcements" ? (
        <div className="teacher-subview">
          <input
            type="text"
            placeholder="Write announcement"
            className="input-field"
            value={newAnnouncement}
            onChange={e => setNewAnnouncement(e.target.value)}
          />
          <button className="btn login-btn" onClick={handleAddAnnouncement}>Post Announcement</button>
          <ul>
            {announcements.map(a => (
              <li key={a.id}><strong>{a.sender}:</strong> {a.text}</li>
            ))}
          </ul>
        </div>
      ) : activeView === "messages" ? (
        <div className="teacher-subview">
          <input
            type="text"
            placeholder="Message to students"
            className="input-field"
            value={newMessage}
            onChange={e => setNewMessage(e.target.value)}
          />
          <button className="btn login-btn" onClick={handleSendMessage}>Send</button>
          <ul>
            {messages.map(m => (
              <li key={m.id}>
                <strong>{m.sender}:</strong> {m.text}
                <br />
                <strong>Reply:</strong> {m.reply || "No reply yet"}
                <br />
                <input
                  type="text"
                  placeholder="Type reply"
                  onKeyDown={e => { if (e.key === "Enter") handleReply(m.id, e.target.value); }}
                />
              </li>
            ))}
          </ul>
        </div>
      ) : activeView === "AIInsights" ? (
        <div className="teacher-subview">
          <h2>AI Insights</h2>
          <p>{aiInsights || "Loading AI insights..."}</p>
        </div>
      ) : null}

    </div>
  );
}

export default AdminDashboard;
