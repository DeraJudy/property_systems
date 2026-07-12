'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Loader2, Trash2, ArrowLeft, Upload } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function AddQAPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [files, setFiles] = useState([]); // Dynamic list tracking active uploads
  const [formData, setFormData] = useState({
    issue: '',
    action_plan: '',
    rag_status: 'Amber',
    owner: '',
    owner_id: '',
    target_date: '',
  });

  useEffect(() => {
    async function fetchUsers() {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email');
      
      if (!error && data) {
        setUsers(data);
        if (data.length > 0) {
          const firstUser = data[0];
          setFormData(prev => ({ 
            ...prev, 
            owner_id: firstUser.id,
            owner: firstUser.full_name || firstUser.email 
          }));
        }
      }
    }
    fetchUsers();
  }, []);

  const handleOwnerChange = (e) => {
    const selectedId = e.target.value;
    const selectedUser = users.find(u => u.id === selectedId);
    setFormData({
      ...formData,
      owner_id: selectedId,
      owner: selectedUser ? (selectedUser.full_name || selectedUser.email) : '',
    });
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    // Filters out video formats entirely to ensure clean document validation
    const nonVideoFiles = selectedFiles.filter(file => !file.type.startsWith('video/'));
    setFiles(prev => [...prev, ...nonVideoFiles]);
  };

  const removeStagedFile = (indexToRemove) => {
    setFiles(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Clears allocations completely if the user abandons the form
  const handleCancelAndLeave = () => {
    setFiles([]);
    setFormData({
      issue: '',
      action_plan: '',
      rag_status: 'Amber',
      owner: '',
      owner_id: '',
      target_date: '',
    });
    router.push('/quality-assurance');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(false);
    setLoading(true);

    try {
      let uploadedUrls = [];

      if (files.length > 0) {
        for (const file of files) {
          const fileExt = file.name.split('.').pop();
          const fileName = `${crypto.randomUUID()}.${fileExt}`;
          const filePath = `evidence/${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from('qaEvidence-attachments')
            .upload(filePath, file);

          if (uploadError) throw uploadError;
          uploadedUrls.push(filePath);
        }
      }

      const { error } = await supabase.from('qa_issues').insert([
        {
          ...formData,
          evidence_urls: uploadedUrls,
        },
      ]);

      if (error) throw error;
      router.push('/quality-assurance');
    } catch (error) {
      alert('Error adding QA action: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md mt-10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Add Audit-Grade QA Action</h2>
        <Button 
          type="button" 
          variant="outline" 
          size="sm" 
          onClick={handleCancelAndLeave}
          className="flex items-center gap-1 border-gray-300 hover:bg-gray-50"
        >
          <ArrowLeft className="w-4 h-4" /> Cancel
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Issue</label>
          <textarea
            required
            value={formData.issue}
            className="mt-1 block w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-gray-900 focus:outline-none text-sm"
            onChange={(e) => setFormData({ ...formData, issue: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">What are we doing about it (Action Plan)</label>
          <textarea
            required
            value={formData.action_plan}
            className="mt-1 block w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-gray-900 focus:outline-none text-sm"
            onChange={(e) => setFormData({ ...formData, action_plan: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">RAG Status</label>
            <select
              className="mt-1 block w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-gray-900 text-sm"
              value={formData.rag_status}
              onChange={(e) => setFormData({ ...formData, rag_status: e.target.value })}
            >
              <option value="Red">🔴 Red (High Priority)</option>
              <option value="Amber">🟡 Amber (Medium Priority)</option>
              <option value="Green">🟢 Green (On Track)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Owner</label>
            <select
              required
              className="mt-1 block w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-gray-900 text-sm"
              value={formData.owner_id}
              onChange={handleOwnerChange}
            >
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.full_name || user.email}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Rollout / Target Date</label>
          <input
            type="date"
            required
            value={formData.target_date}
            className="mt-1 block w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-gray-900 text-sm"
            onChange={(e) => setFormData({ ...formData, target_date: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Evidence Attachments (Documents/Photos)</label>
          <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 bg-gray-50 text-center relative hover:bg-gray-100 transition">
            <input
              type="file"
              multiple
              accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={handleFileChange}
            />
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-1" />
            <span className="text-xs text-gray-500 font-medium">Click or drag files here to stage (No video formats allowed)</span>
          </div>

          {files.length > 0 && (
            <div className="mt-3 space-y-1 bg-white border border-gray-100 rounded-md p-2">
              <p className="text-xs font-semibold text-gray-500 px-1 mb-1">Staged Files to Upload:</p>
              {files.map((file, idx) => (
                <div key={idx} className="flex items-center justify-between p-1.5 bg-gray-50 rounded text-xs">
                  <span className="truncate max-w-[80%] text-gray-700 font-medium">{file.name}</span>
                  <button 
                    type="button" 
                    onClick={() => removeStagedFile(idx)}
                    className="text-red-500 hover:text-red-700 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white hover:bg-gray-900 h-10 font-medium tracking-wide shadow-sm"
        >
          {loading ? (
            <span className="flex items-center gap-2 justify-center"><Loader2 className="w-4 h-4 animate-spin" /> Staging Assets...</span>
          ) : (
            'Save Audit Action'
          )}
        </Button>
      </form>
    </div>
  );
}