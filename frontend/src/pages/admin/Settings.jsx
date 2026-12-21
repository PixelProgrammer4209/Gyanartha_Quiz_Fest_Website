import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

const Settings = () => {
  const [dates, setDates] = useState({
    registrationStart: "",
    registrationEnd: "",
    quizDate: "",
  });
  const navigate = useNavigate();

  const handleSave = () => {
    // Save settings to backend
    console.log("Settings saved:", dates);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <Navbar />
      <main className="max-w-3xl mx-auto bg-white rounded-lg p-8 shadow-lg">
        <h2 className="text-2xl font-bold text-center mb-8">Admin Settings</h2>
        <form className="space-y-6">
          <div>
            <label className="block text-gray-700 mb-2">
              Registration Start Date
            </label>
            <input
              value={dates.registrationStart}
              onChange={(e) =>
                setDates({ ...dates, registrationStart: e.target.value })
              }
              type="date"
              className="border rounded px-4 py-2 w-full"
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-2">
              Registration End Date
            </label>
            <input
              value={dates.registrationEnd}
              onChange={(e) =>
                setDates({ ...dates, registrationEnd: e.target.value })
              }
              type="date"
              className="border rounded px-4 py-2 w-full"
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-2">
              Quiz Date
            </label>
            <input
              value={dates.quizDate}
              onChange={(e) => setDates({ ...dates, quizDate: e.target.value })}
              type="date"
              className="border rounded px-4 py-2 w-full"
            />
          </div>
          <button
            type="button"
            onClick={handleSave}
            className="w-full bg-green-600 text-white py-3 rounded hover:bg-green-700 transition"
          >
            Save Settings
          </button>
        </form>
      </main>
      <Footer />
    </div>
  );
};

export default Settings;