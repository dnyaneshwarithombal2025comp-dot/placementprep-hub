'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';

type Company = {
  id: string;
  name: string;
  logo: string | null;
  category: string | null;
  _count: { questions: number };
};

export default function CompaniesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/auth/signin');
    if (status === 'authenticated') {
      fetch('/api/companies')
        .then(res => {
          if (!res.ok) throw new Error('Failed to fetch companies');
          return res.json();
        })
        .then(data => {
          setCompanies(data);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setError('Could not load companies. Please refresh.');
          setLoading(false);
        });
    }
  }, [status, router]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="flex justify-center items-center h-screen">
          <div className="text-gray-600">Loading companies...</div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="flex justify-center items-center h-screen">
          <div className="text-red-600">{error}</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-indigo-800">
              Explore Top Companies
            </h1>
            <p className="text-gray-600 mt-2 text-lg">
              Practice company‑specific coding questions and ace your placement interviews.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {companies.map(company => (
              <div
                key={company.id}
                className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    {company.logo ? (
                      <img
                        src={company.logo}
                        alt={company.name}
                        className="w-14 h-14 rounded-full object-cover border border-gray-200"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xl">
                        {company.name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h2 className="text-xl font-bold text-gray-800">{company.name}</h2>
                      <p className="text-sm text-gray-500">
                        {company._count.questions} {company._count.questions === 1 ? 'question' : 'questions'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => router.push(`/companies/${company.id}`)}
                    className="w-full bg-blue-600 text-white py-2.5 rounded-xl hover:bg-blue-700 transition font-medium"
                  >
                    Start Practice →
                  </button>
                </div>
              </div>
            ))}
          </div>

          {companies.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No companies found. Please check back later.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}