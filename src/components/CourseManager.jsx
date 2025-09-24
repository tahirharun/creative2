import React, { useState, useEffect } from "react";
import { db, auth } from "../firebase";
import { collection, addDoc, getDocs, deleteDoc, doc, query, where } from "firebase/firestore";

function CourseManager({ role = "admin", handleBack, handleLogout }) {
  const [courses, setCourses] = useState([]);
  const [newCourse, setNewCourse] = useState("");

  const uid = auth.currentUser?.uid;

  // Load courses from Firestore
  useEffect(() => {
    const fetchCourses = async () => {
      let q = collection(db, "courses");
      if (role === "teacher") {
        q = query(q, where("createdBy", "==", uid));
      }
      const snap = await getDocs(q);
      setCourses(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    };
    fetchCourses();
  }, [role, uid]);

  const handleAdd = async () => {
    if (!newCourse.trim()) return;

    const docRef = await addDoc(collection(db, "courses"), {
      name: newCourse,
      createdBy: uid || "admin",
    });

    setCourses([...courses, { id: docRef.id, name: newCourse, createdBy: uid }]);
    setNewCourse("");
  };

  const handleRemove = async (id) => {
    await deleteDoc(doc(db, "courses", id));
    setCourses(courses.filter((c) => c.id !== id));
  };

  return (
    <div className="teacher-subview">
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
        {handleBack && <button className="btn back-btn" onClick={handleBack}>Back</button>}
        {handleLogout && <button className="btn logout-btn" onClick={handleLogout}>Logout</button>}
      </div>

      <h2>{role === "admin" ? "Manage Courses (Admin)" : "My Courses (Teacher)"}</h2>

      <div style={{ marginBottom: "1rem" }}>
        <input
          type="text"
          placeholder="Enter new course"
          className="input-field"
          value={newCourse}
          onChange={(e) => setNewCourse(e.target.value)}
        />
        <button className="btn login-btn" onClick={handleAdd}>Add Course</button>
      </div>

      <ul>
        {courses.map((course) => (
          <li key={course.id}>
            {course.name}{" "}
            <button className="btn delete-btn" onClick={() => handleRemove(course.id)}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default CourseManager;
