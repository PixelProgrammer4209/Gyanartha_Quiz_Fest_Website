import React from "react";

const QuizCard = ({ quiz }) => {
  return (
    <div className="bg-white rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow">
      <h3 className="text-xl font-bold mb-2">{quiz.title}</h3>
      <p className="text-gray-600 mb-4">{quiz.description}</p>
      <div className="flex gap-2">
        <span>Members: {quiz.maxMembers}</span>
        <span>{quiz.fee}</span>
      </div>
    </div>
  );
};

export default QuizCard;