'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useState, useEffect, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';

interface Student {
  id: number;
  name: string;
  class_name: string;
  gender: string;
  father_name: string;
  class_marks: string;
}

export default function Home() {
  const [students, setStudents] = useState<Student[]>([]);
  const [name, setName] = useState('');
  const [className, setClassName] = useState('');
  const [gender, setGender] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [classMarks, setClassMarks] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const { token } = useAuth();

  const API_URL = 'http://127.0.0.1:8000/students/';

  const fetchStudents = async () => {
    try {
      const headers: HeadersInit = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const response = await fetch(API_URL, {
        headers: headers
      });
      if (!response.ok) {
        throw new Error('Failed to fetch students');
      }
      const data = await response.json();
      setStudents(data);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [token]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!token) {
      setError("You must be logged in to add a student.");
      return;
    }
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, class_name: className, gender, father_name: fatherName, class_marks: classMarks }),
      });
      if (!response.ok) {
        throw new Error('Failed to add student');
      }
      const newStudent = await response.json();
      setStudents([...students, newStudent]);
      setName('');
      setClassName('');
      setGender('');
      setFatherName('');
      setClassMarks('');
    } catch (error: any) {
      setError(error.message);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1, transition: { staggerChildren: 0.2 } },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 },
  };

  const handleDelete = async (id: number) => {
    setError(null);
    if (!token) {
      setError("You must be logged in to delete a student.");
      return;
    }
    try {
      const response = await fetch(`${API_URL}${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        },
      });
      if (!response.ok) {
        throw new Error('Failed to delete student');
      }
      setStudents(students.filter((student) => student.id !== id));
    } catch (error: any) {
      setError(error.message);
    }
  };

  return (
    <div className="flex flex-col items-center p-8 text-white">
      <h1 className="text-4xl font-bold mb-8">Student Management</h1>

      {token && (
        <div className="w-full max-w-md mb-8">
          <form onSubmit={handleSubmit} className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold mb-4">Add Student</h2>
            {error && <p className="text-red-500 mb-4">{error}</p>}
            <div className="mb-4">
              <label htmlFor="name" className="block text-sm font-medium mb-2">Name</label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2 rounded bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="mb-4">
              <label htmlFor="className" className="block text-sm font-medium mb-2">Class Name</label>
              <input
                type="text"
                id="className"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="w-full p-2 rounded bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="mb-4">
              <label htmlFor="gender" className="block text-sm font-medium mb-2">Gender</label>
              <select
                id="gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full p-2 rounded bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <div className="mb-4">
              <label htmlFor="fatherName" className="block text-sm font-medium mb-2">Father's Name</label>
              <input
                type="text"
                id="fatherName"
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
                className="w-full p-2 rounded bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="mb-4">
              <label htmlFor="classMarks" className="block text-sm font-medium mb-2">Class Marks</label>
              <input
                type="text"
                id="classMarks"
                value={classMarks}
                onChange={(e) => setClassMarks(e.target.value)}
                className="w-full p-2 rounded bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 p-2 rounded">Add Student</button>
          </form>
        </div>
      )}

      <div className="w-full max-w-4xl">
        <h2 className="text-2xl font-bold mb-4">Student List</h2>
        {loading && <p>Loading students...</p>}
        {error && !loading && <p className="text-red-500">{error}</p>}
        {!loading && !error && (
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <AnimatePresence>
              {students.map((student) => (
                <motion.div
                  key={student.id}
                  variants={itemVariants}
                  exit={{ opacity: 0, scale: 0.5 }}
                  className="bg-gray-800 p-6 rounded-lg shadow-lg relative"
                >
                  {token && (
                    <button
                      onClick={() => handleDelete(student.id)}
                      className="absolute top-2 right-2 text-gray-500 hover:text-white"
                    >
                      <X size={18} />
                    </button>
                  )}
                  <p className="text-xl font-bold">{student.name}</p>
                  <p className="text-gray-400">Class: {student.class_name}</p>
                  <p className="text-gray-400">Gender: {student.gender}</p>
                  <p className="text-gray-400">Father's Name: {student.father_name}</p>
                  <p className="text-gray-400">Marks: {student.class_marks}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}