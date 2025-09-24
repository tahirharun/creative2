import React, { useState, useEffect } from "react";
import CourseManager from "./CourseManager";
import { db } from "../firebase";
import { collection, addDoc, query, where, onSnapshot, serverTimestamp, orderBy } from "firebase/firestore";

function TeacherDashboard({ user, handleLogout, allUsers, setAllUsers, courses, addCourse, removeCourse }) {
  const [activeView, setActiveView] = useState("");
  const [newAnnouncement, setNewAnnouncement] = useState("");
  const [announcements, setAnnouncements] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [aiQuizPrompt, setAIQuizPrompt] = useState("");
  const [generatedQuiz, setGeneratedQuiz] = useState("");
  const students = allUsers.filter(u => u.role === "student");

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
    const q = query(msgRef, where("recipientRole", "==", "teacher"), orderBy("timestamp", "asc"));
    const unsubscribe = onSnapshot(q, snapshot => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(msgs);
    });
    return () => unsubscribe();
  }, []);

  // Post announcement
  const handleAddAnnouncement = async () => {
    if (!newAnnouncement.trim()) return;
    await addDoc(collection(db, "announcements"), {
      sender: user.name || user.email,
      text: newAnnouncement,
      timestamp: serverTimestamp()
    });
    setNewAnnouncement("");
  };

  // Send message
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

  // AI Quiz Generator
  const generateAIQuiz = async () => {
    if (!aiQuizPrompt.trim()) return;
    try {
      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: aiQuizPrompt })
      });
      const data = await response.json();
      setGeneratedQuiz(data.quiz);
    } catch (err) {
      console.error(err);
      alert("Failed to generate quiz");
    }
  };

  return (
    <div className="dashboard teacher-style-dashboard" style={{ position: "relative", minHeight: "100vh" }}>
      {/* Top-right Back + Logout buttons */}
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

      <h1>Teacher Dashboard</h1>
      <p>Welcome, {user.name || user.email}</p>

      {!activeView ? (
        <div className="dashboard-main teacher-style-cards">
          <div className="card" onClick={() => setActiveView("myCourses")}>My Courses</div>
          <div className="card" onClick={() => setActiveView("students")}>Active Students</div>
          <div className="card" onClick={() => setActiveView("announcements")}>Announcements</div>
          <div className="card" onClick={() => setActiveView("messages")}>Messages</div>
          <div className="card" onClick={() => setActiveView("aiQuiz")}>AI Quiz Generator</div>
        </div>
      ) : activeView === "myCourses" ? (
        <CourseManager courses={courses} addCourse={addCourse} removeCourse={removeCourse} role="teacher" />
      ) : activeView === "students" ? (
        <div className="teacher-subview">
          <h2>Active Students</h2>
          {students.length === 0 ? <p>No active students.</p> :
            <ul>{students.map((s, i) => <li key={i}>{s.name || s.email}</li>)}</ul>}
        </div>
      ) : activeView === "announcements" ? (
        <div className="teacher-subview">
          <input type="text" placeholder="Write announcement" className="input-field" value={newAnnouncement} onChange={e => setNewAnnouncement(e.target.value)} />
          <button className="btn login-btn" onClick={handleAddAnnouncement}>Post Announcement</button>
          <ul>{announcements.map(a => <li key={a.id}><strong>{a.sender}:</strong> {a.text}</li>)}</ul>
        </div>
      ) : activeView === "messages" ? (
        <div className="teacher-subview">
          <input type="text" placeholder="Message to students" className="input-field" value={newMessage} onChange={e => setNewMessage(e.target.value)} />
          <button className="btn login-btn" onClick={handleSendMessage}>Send</button>
          <ul>{messages.map(m => <li key={m.id}><strong>{m.sender}:</strong> {m.text} <br /> Reply: {m.reply || "No reply yet"}</li>)}</ul>
        </div>
      ) : activeView === "aiQuiz" ? (
        <div className="teacher-subview">
          <h2>AI Quiz Generator</h2>
          <textarea
            className="input-field"
            placeholder="Enter course material or topic"
            value={aiQuizPrompt}
            onChange={e => setAIQuizPrompt(e.target.value)}
          />
          <button className="btn login-btn" onClick={generateAIQuiz}>Generate Quiz</button>
          {generatedQuiz && (
            <div style={{ marginTop: "20px" }}>
              <h4>Generated Quiz:</h4>
              <pre>{generatedQuiz}</pre>
            </div>
          )}
        </div>
      ) : null}

    </div>
  );
}

export default TeacherDashboard;
