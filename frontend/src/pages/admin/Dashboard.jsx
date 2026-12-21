import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

const Dashboard = () => {
  const { action } = useParams();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <Navbar />
      <main className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg p-8 shadow-md mb-8">
          <h2 className="text-2xl font-bold text-blue-800 mb-6">
            Admin Dashboard
          </h2>
          <p>
            {action === "verify"
              ? "Verify registrations and manage teams"
              : action === "checkin"
                ? "Mark teams as checked in"
                : "Dashboard home - view registrations"}
          </p>
          <div className="space-y-4">
            <button
              onClick={() => navigate("/dashboard/verify")}
              className="w-full bg-green-500 text-white py-2 rounded hover:bg-green-600 transition"
            >
              View Registrations
            </button>
            <button
              onClick={() => navigate("/dashboard/checkin")}
              className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition"
            >
              Check-in Teams
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard;