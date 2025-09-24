import React, { useState } from "react";

function AIQuizTool() {
  const [prompt, setPrompt] = useState("");
  const [quiz, setQuiz] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGenerateQuiz = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await response.json();
      setQuiz(data.quiz);
    } catch (err) {
      console.error(err);
      alert("Error generating quiz");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h3>AI Quiz Generator</h3>
      <textarea
        placeholder="Enter topic or material"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        className="input-field"
      />
      <button onClick={handleGenerateQuiz} disabled={loading} className="btn login-btn">
        {loading ? "Generating..." : "Generate Quiz"}
      </button>
      {quiz && <pre className="teacher-subview">{quiz}</pre>}
    </div>
  );
}

export default AIQuizTool;
