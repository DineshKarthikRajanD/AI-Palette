import React, { useState } from "react";
import axios from "axios";

const App = () => {
  const [prompt, setPrompt] = useState("");
  const [colors, setColors] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return alert("Please enter a theme or mood!");

    setLoading(true);
    setColors([]);

    try {
      const response = await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          model: "openai/gpt-3.5-turbo",
          messages: [
            {
              role: "user",
              content: `Generate a 5-color modern HEX color palette for the theme: "${prompt}".
                        Return only HEX codes separated by commas (no text, no explanations).`,
            },
          ],
        },
        {
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_OPENROUTER_API_KEY}`,
            "HTTP-Referer": window.location.origin,
            "X-Title": "AI Color Palette Generator",
            "Content-Type": "application/json",
          },
        }
      );

      const message = response.data.choices[0].message.content;
      const extractedColors = message
        .split(",")
        .map((c) => c.trim())
        .filter((c) => /^#([0-9A-F]{3}){1,2}$/i.test(c));

      setColors(extractedColors);
    } catch (err) {
      console.error("❌ Error generating colors:", err);
      alert("Something went wrong. Please check your API key.");
    } finally {
      setLoading(false);
    }
  };

  const copyColor = (color) => {
    navigator.clipboard.writeText(color);
    alert(`${color} copied to clipboard!`);
  };

  return (
    <div className="bg-[#1E1B4B] min-h-screen text-white flex flex-col items-center justify-center px-4 py-10">
      <h1 className="text-4xl font-bold text-center mb-4">
        AI Color Palette Generator
      </h1>

      <input
        type="text"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        className="w-full max-w-md text-white bg-[#2A265F] border rounded p-3 mb-4"
        placeholder="Enter your brand / mood (e.g. Sunset, Nature, Minimal)"
      />

      <button
        className="bg-[#10B981] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#059669] transition"
        disabled={loading}
        onClick={handleGenerate}
      >
        {loading ? "Generating..." : "Generate Palette"}
      </button>

      {colors.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mt-10">
          {colors.map((color, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center cursor-pointer"
              onClick={() => copyColor(color)}
            >
              <div
                className="w-20 h-20 rounded-lg shadow-lg"
                style={{ backgroundColor: color }}
              ></div>
              <p className="mt-2 text-sm font-semibold">{color}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default App;
