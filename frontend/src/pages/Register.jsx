import React, { useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const Register = () => {
  const [teamSize, setTeamSize] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <Navbar />
      <main className="max-w-md mx-auto bg-white rounded-lg p-8 shadow-lg">
        <h2 className="text-2xl font-bold text-center mb-8">
          Register Your Team
        </h2>
        <form className="space-y-6">
          <div>
            <label className="block text-gray-700 mb-2">
              Team Size
            </label>
            <select
              value={teamSize}
              onChange={(e) => setTeamSize(Number(e.target.value))}
              className="border rounded px-4 py-2"
            >
              <option value={1}>1 member</option>
              <option value={2}>2 members</option>
              <option value={3}>3 members</option>
              <option value={4}>4 members</option>
            </select>
          </div>
          <div>
            <label className="block text-gray-700 mb-2">Team Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              type="text"
              placeholder="Enter your team name"
              className="border rounded px-4 py-2 w-full"
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-2">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="team@example.com"
              className="border rounded px-4 py-2 w-full"
            />
          </div>
          <button
            type="submit"
            disabled={!name.trim() || !email.trim()}
            className="w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700 transition"
          >
            Continue to UPI Payment
          </button>
        </form>
      </main>
      <Footer />
    </div>
  );
};

export default Register;