'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

// Define types for the data structures
type StudentChartData = { name: string; solved: number };
type CompanyChartData = { name: string; count: number };
type StudentListItem = { id: string; name: string | null; email: string; solved: number };

export default function CoordinatorPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState({ students: 0, solvedTotal: 0, companies: 0 });
  const [studentData, setStudentData] = useState<StudentChartData[]>([]);
  const [companyData, setCompanyData] = useState<CompanyChartData[]>([]);
  const [studentsList, setStudentsList] = useState<StudentListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/auth/signin');
    if (status === 'authenticated' && session?.user?.role !== 'COORDINATOR') {
      router.push('/dashboard');
    }
    if (status === 'authenticated' && session?.user?.role === 'COORDINATOR') {
      fetch('/api/coordinator/stats')
        .then(res => res.json())
        .then(data => {
          setStats(data.stats);
          setStudentData(data.studentChart);
          setCompanyData(data.companyChart);
          setStudentsList(data.students);
          setLoading(false);
        })
        .catch(err => console.error(err));
    }
  }, [status, session, router]);

  if (loading) return <div className="flex justify-center items-center h-screen">Loading dashboard...</div>;

  // Calculate max solved for Y-axis domain (ensures integer steps)
  const maxSolved = studentData.length > 0 ? Math.max(...studentData.map(d => d.solved), 1) : 1;
  const yDomain = [0, Math.ceil(maxSolved * 1.1)];

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-100">
        <div className="bg-linear-to-r from-blue-700 to-indigo-800 text-white">
          <div className="container mx-auto px-4 py-6">
            <h1 className="text-3xl font-bold">Coordinator Dashboard</h1>
            <p className="text-blue-100">Welcome, {session?.user?.name}</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-2xl shadow p-6 flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Total Students</p>
                <p className="text-2xl font-bold text-gray-800">{stats.students}</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow p-6 flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-full">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Questions Solved</p>
                <p className="text-2xl font-bold text-gray-800">{stats.solvedTotal}</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow p-6 flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-full">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Companies</p>
                <p className="text-2xl font-bold text-gray-800">{stats.companies}</p>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid lg:grid-cols-2 gap-8 mb-8">
            <div className="bg-white rounded-2xl shadow p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Students vs Solved Questions</h2>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={studentData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} interval={0} />
                  <YAxis domain={yDomain} tickFormatter={(value) => `${Math.floor(value)}`} />
                  <Tooltip formatter={(value) => [`${value} solved`, 'Count']} />
                  <Legend />
                  <Bar dataKey="solved" fill="#3B82F6" name="Solved Questions" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white rounded-2xl shadow p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Solved Questions by Company</h2>
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={companyData}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={130}
                    label={({ name, percent }) => `${name}: ${((percent ?? 0) * 100).toFixed(0)}%`}
                  >
                    {companyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name, props) => [`${value} solved`, props.payload.name]} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Student Table */}
          <div className="bg-white rounded-2xl shadow overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b">
              <h2 className="text-xl font-semibold text-gray-800">Student Progress</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Solved</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {studentsList.map((student) => (
                    <tr key={student.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{student.name || "—"}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{student.email}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{student.solved}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <a href={`/coordinator/student/${student.id}`} className="text-blue-700 hover:text-blue-900 font-medium">
                          View Details →
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}