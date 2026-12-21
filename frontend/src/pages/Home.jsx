import React from "react";
import Navbar from "../components/Navbar";
import QuizCard from "../components/QuizCard";
import Footer from "../components/Footer";

const Home = () => {
  const quizzes = [
    {
      id: 1,
      title: "General Knowledge",
      description: "Test your knowledge across various topics",
      maxMembers: 4,
      fee: "₹500",
    },
    {
      id: 2,
      title: "Science Quiz",
      description: "Questions from physics, chemistry, and biology",
      maxMembers: 4,
      fee: "₹500",
    },
    {
      id: 3,
      title: "Current Affairs",
      description: "Stay updated with recent events and news",
      maxMembers: 4,
      fee: "₹500",
    },
    {
      id: 4,
      title: "Coding Challenge",
      description: "Programming problems and algorithms",
      maxMembers: 2,
      fee: "₹750",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-100 to-white">
      <Navbar />
      <main className="max-w-7xl mx-auto py-12 px-4">
        <div className="text-3xl font-bold text-blue-800 mb-8">
          Welcome to Gyanartha Quiz Fest 2027
        </div>
        <p className="text-gray-600 mb-12">
          Compete with teams of 1-4 members and win exciting prizes!
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quizzes.map((quiz) => (
            <QuizCard key={quiz.id} quiz={quiz} />
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Home;