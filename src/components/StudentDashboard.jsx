import React, { useState } from "react";

function StudentDashboard({ 
  user, 
  handleLogout, 
  courses, 
  enrolledCourses, 
  enrollCourse, 
  announcements, 
  messages, 
  addMessage 
}) {
  const [activeSection, setActiveSection] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [aiPrompt, setAIPrompt] = useState("");
  const [aiResult, setAIResult] = useState("");

  // Filter courses based on search term
  const filteredCourses = courses.filter(c => c.toLowerCase().includes(searchTerm.toLowerCase()));

  // Handle sending a message
  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    addMessage({
      sender: user.name || user.email,
      recipientRole: "teacher",
      text: newMessage,
      reply: ""
    });
    setNewMessage("");
  };

  // AI placeholder
  const generateAI = () => {
    if (!aiPrompt.trim()) return;
    setAIResult(`AI generated content for: "${aiPrompt}"`);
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

      {/* Main Cards */}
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
          <input 
            type="text" 
            placeholder="Search courses..." 
            className="input-field" 
            value={searchTerm} 
            onChange={e => setSearchTerm(e.target.value)} 
          />
          <ul>
            {filteredCourses.map((c, i) => (
              <li key={i} style={{ marginBottom: "15px" }}>
                <span>{c}</span>
                <br />
                <button
                  className="btn login-btn"
                  style={{ marginTop: "5px" }}
                  onClick={() => enrollCourse(c)}
                >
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
          <ul>
            {announcements.map((a, i) => (
              <li key={i}><strong>{a.sender}:</strong> {a.text}</li>
            ))}
          </ul>
        </div>
      ) : activeSection === "messages" ? (
        <div className="teacher-subview">
          <input 
            type="text" 
            placeholder="Message to teacher" 
            className="input-field" 
            value={newMessage} 
            onChange={e => setNewMessage(e.target.value)} 
          />
          <button className="btn login-btn" onClick={handleSendMessage}>Send</button>
          <ul>
            {messages.map((m, i) => (
              <li key={i}>
                <strong>{m.sender}:</strong> {m.text} <br />
                Reply: {m.reply || "No reply yet"}
              </li>
            ))}
          </ul>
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
