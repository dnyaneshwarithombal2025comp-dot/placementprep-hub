'use client';

import { useState, useRef } from 'react';
import { requestInterview } from '@/app/actions/mockInterview';

export default function InterviewRequestForm() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const formData = new FormData(e.currentTarget);
    const date = formData.get('date') as string;
    const time = formData.get('time') as string;
    // Combine date and time into ISO string
    const scheduledAt = new Date(`${date}T${time}:00`).toISOString();
    formData.append('scheduledAt', scheduledAt);
    formData.delete('date');
    formData.delete('time');

    try {
      await requestInterview(formData);
      setMessage('Request submitted! Coordinator will contact you.');
      formRef.current?.reset();
    } catch (error) {
      console.error('Request error:', error);
      setMessage('Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Date</label>
        <input
          type="date"
          name="date"
          required
          className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Time</label>
        <input
          type="time"
          name="time"
          required
          className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <p className="text-xs text-gray-400 mt-1">Select a convenient time (24‑hour format).</p>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
        <textarea
          name="notes"
          rows={3}
          className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Any specific topics or questions you'd like to cover..."
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 font-medium"
      >
        {loading ? 'Submitting...' : 'Request Interview'}
      </button>
      {message && (
        <p className={`text-sm text-center ${message.includes('submitted') ? 'text-green-600' : 'text-red-600'}`}>
          {message}
        </p>
      )}
    </form>
  );
}