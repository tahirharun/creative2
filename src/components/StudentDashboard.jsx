import React, { useState, useEffect } from "react";
import { db } from "../firebase";
import { collection, addDoc, query, where, onSnapshot, serverTimestamp, orderBy } from "firebase/firestore";

function StudentDashboard({ user, handleLogout, courses, enrolledCourses, enrollCourse }) {
  const [activeSection, setActiveSection] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [aiPrompt, setAIPrompt] = useState("");
  const [aiResult, setAIResult] = useState("");

  // Filter courses
  const filteredCourses = courses.filter(c => c.toLowerCase().includes(searchTerm.toLowerCase()));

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
    const q = query(msgRef, where("recipientRole", "==", "student"), orderBy("timestamp", "asc"));
    const unsubscribe = onSnapshot(q, snapshot => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(msgs);
    });
    return () => unsubscribe();
  }, []);

  // Send message
  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    await addDoc(collection(db, "messages"), {
      sender: user.name || user.email,
      recipientRole: "teacher",
      text: newMessage,
      reply: "",
      timestamp: serverTimestamp()
    });
    setNewMessage("");
  };

  // AI lesson summary / quiz suggestion
  const generateAI = async () => {
    if (!aiPrompt.trim()) return;
    try {
      const response = await fetch("/api/generate-lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: aiPrompt })
      });
      const data = await response.json();
      setAIResult(data.result);
    } catch (err) {
      console.error(err);
      alert("Failed to generate AI content");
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
        {activeSection && <button className="btn back-btn" onClick={() => setActiveSection("")}>Back</button>}
        <button className="btn logout-btn" onClick={handleLogout}>Logout</button>
      </div>

      <h1>Student Dashboard</h1>
      <p>Welcome, {user.name || user.email}</p>

      {!activeSection ? (
        <div className="dashboard-main teacher-style-cards">
          <div className="card" onClick={() => setActiveSection("browse")}>Browse Courses</div>
          <div className="card" onClick={() => setActiveSection("enrolled")}>My Enrolled Courses</div>
          <div className="card" onClick={() => setActiveSection("announcements")}>Announcements</div>
          <div className="card" onClick={() => setActiveSection("messages")}>Messages</div>
          <div className="card" onClick={() => setActiveSection("ai")}>AI Learning Tool</div>
        </div>
      ) : activeSection === "browse" ? (
        <div className="teacher-subview">
          <input type="text" placeholder="Search courses..." className="input-field" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          <ul>
            {filteredCourses.map((c, i) => (
              <li key={i}>
                {c}
                <button className="btn login-btn" style={{ marginLeft: "10px" }} onClick={() => enrollCourse(c)}>
                  {enrolledCourses.includes(c) ? "Enrolled" : "Enroll"}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : activeSection === "enrolled" ? (
        <div className="teacher-subview">
          {enrolledCourses.length === 0 ? <p>No enrolled courses.</p> :
            <ul>{enrolledCourses.map((c, i) => <li key={i}>{c}</li>)}</ul>}
        </div>
      ) : activeSection === "announcements" ? (
        <div className="teacher-subview">
          <ul>{announcements.map(a => <li key={a.id}><strong>{a.sender}:</strong> {a.text}</li>)}</ul>
        </div>
      ) : activeSection === "messages" ? (
        <div className="teacher-subview">
          <input type="text" placeholder="Message to teacher" className="input-field" value={newMessage} onChange={e => setNewMessage(e.target.value)} />
          <button className="btn login-btn" onClick={handleSendMessage}>Send</button>
          <ul>{messages.map(m => <li key={m.id}><strong>{m.sender}:</strong> {m.text} <br /> Reply: {m.reply || "No reply yet"}</li>)}</ul>
        </div>
      ) : activeSection === "ai" ? (
        <div className="teacher-subview">
          <h2>AI Learning Tool</h2>
          <textarea
            className="input-field"
            placeholder="Enter lesson or topic..."
            value={aiPrompt}
            onChange={e => setAIPrompt(e.target.value)}
          />
          <button className="btn login-btn" onClick={generateAI}>Generate Summary / Quiz</button>
          {aiResult && (
            <div style={{ marginTop: "20px" }}>
              <h4>AI Result:</h4>
              <pre>{aiResult}</pre>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

export default StudentDashboard;
