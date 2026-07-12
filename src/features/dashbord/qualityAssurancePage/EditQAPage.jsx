'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Loader2, Trash2, ArrowLeft, Upload, FileText } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function EditQAPage() {
  const router = useRouter();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [users, setUsers] = useState([]);
  const [newFiles, setNewFiles] = useState([]); // Temporary list for new files
  const [existingUrls, setExistingUrls] = useState([]); // Track files already saved in DB
  const [formData, setFormData] = useState({
    issue: '',
    action_plan: '',
    rag_status: '',
    owner: '',
    owner_id: '',
    target_date: '',
  });

  useEffect(() => {
    async function loadData() {
      const { data: userData } = await supabase.from('profiles').select('id, full_name, email');
      if (userData) setUsers(userData);

      const { data: qaData, error } = await supabase.from('qa_issues').select('*').eq('id', id).single();
      if (!error && qaData) {
        setFormData({
          issue: qaData.issue,
          action_plan: qaData.action_plan,
          rag_status: qaData.rag_status,
          owner: qaData.owner,
          owner_id: qaData.owner_id || '',
          target_date: qaData.target_date,
        });
        setExistingUrls(qaData.evidence_urls || []);
      } else {
        alert('Error parsing requested QA row information.');
      }
      setLoading(false);
    }
    loadData();
  }, [id]);

  const handleOwnerChange = (e) => {
    const selectedId = e.target.value;
    const selectedUser = users.find(u => u.id === selectedId);
    setFormData({
      ...formData,
      owner_id: selectedId,
      owner: selectedUser ? (selectedUser.full_name || selectedUser.email) : '',
    });
  };

  const handleNewFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    const nonVideoFiles = selectedFiles.filter(file => !file.type.startsWith('video/'));
    setNewFiles(prev => [...prev, ...nonVideoFiles]);
  };

  // Immediate cloud deletion mechanism for existing saved documents
  const deleteExistingFile = async (urlPathToDelete) => {
    if (!confirm("Are you sure you want to permanently delete this attached document from storage?")) return;

    try {
      // 1. Drop asset reference tracking inside storage
      const { error: storageError } = await supabase.storage
        .from('qaEvidence-attachments')
        .remove([urlPathToDelete]);

      if (storageError) throw storageError;

      // 2. Clear from local state array
      const updatedUrls = existingUrls.filter(path => path !== urlPathToDelete);
      setExistingUrls(updatedUrls);

      // 3. Keep DB entry actively in sync
      const { error: dbError } = await supabase
        .from('qa_issues')
        .update({ evidence_urls: updatedUrls })
        .eq('id', id);

      if (dbError) throw dbError;
    } catch (err) {
      alert("Asset deletion failed: " + err.message);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      let uploadedUrls = [...existingUrls];

      // Upload newly added files
      if (newFiles.length > 0) {
        for (const file of newFiles) {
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

      const { error } = await supabase
        .from('qa_issues')
        .update({
          issue: formData.issue,
          action_plan: formData.action_plan,
          rag_status: formData.rag_status,
          owner: formData.owner,
          owner_id: formData.owner_id,
          target_date: formData.target_date,
          evidence_urls: uploadedUrls,
        })
        .eq('id', id);

      if (error) throw error;
      router.push('/quality-assurance');
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center mt-20 text-gray-500 flex items-center justify-center gap-2"><Loader2 className="animate-spin w-5 h-5" /> Reading Audit Matrix...</div>;

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md mt-10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Edit QA Action Plan</h2>
        <Button 
          type="button" 
          variant="outline" 
          size="sm" 
          onClick={() => router.push('/quality-assurance')}
          className="flex items-center gap-1 border-gray-300 hover:bg-gray-50"
        >
          <ArrowLeft className="w-4 h-4" /> Cancel
        </Button>
      </div>

      <form onSubmit={handleUpdate} className="space-y-4">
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
          <label className="block text-sm font-medium text-gray-700">What are we doing about it</label>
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
              <option value="Red">Red</option>
              <option value="Amber">Amber</option>
              <option value="Green">Green</option>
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
          <label className="block text-sm font-medium text-gray-700">Target Date</label>
          <input
            type="date"
            required
            value={formData.target_date}
            className="mt-1 block w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-gray-900 text-sm"
            onChange={(e) => setFormData({ ...formData, target_date: e.target.value })}
          />
        </div>

        {/* Existing file management dashboard layout view */}
        {existingUrls.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Currently Attached Evidence</label>
            <div className="space-y-1 bg-gray-50 border border-gray-200 rounded p-2.5">
              {existingUrls.map((path, index) => {
                const { data } = supabase.storage.from('qaEvidence-attachments').getPublicUrl(path);
                return (
                  <div key={index} className="flex items-center justify-between p-1.5 bg-white border border-gray-100 rounded text-xs shadow-sm">
                    <a href={data.publicUrl} target="_blank" rel="noreferrer" className="text-blue-600 underline flex items-center gap-1.5 font-medium truncate max-w-[80%] hover:text-blue-800">
                      <FileText className="w-3.5 h-3.5 text-gray-400" /> Document {index + 1}
                    </a>
                    <button
                      type="button"
                      onClick={() => deleteExistingFile(path)}
                      className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Upload Additional Evidence</label>
          <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 bg-gray-50 text-center relative hover:bg-gray-100 transition">
            <input
              type="file"
              multiple
              accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={handleNewFileChange}
            />
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-1" />
            <span className="text-xs text-gray-500 font-medium">Click to append more documents (No videos)</span>
          </div>

          {newFiles.length > 0 && (
            <div className="mt-2 space-y-1 bg-white border border-gray-100 rounded p-2">
              <p className="text-xs font-semibold text-gray-500 mb-1">Newly Selected Files:</p>
              {newFiles.map((f, i) => (
                <div key={i} className="flex items-center justify-between p-1 bg-gray-50 rounded text-xs">
                  <span className="truncate max-w-[85%] text-gray-600">{f.name}</span>
                  <button type="button" onClick={() => setNewFiles(prev => prev.filter((_, idx) => idx !== i))} className="text-red-500">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <Button
          type="submit"
          disabled={saving}
          className="w-full bg-black text-white hover:bg-gray-900 h-10 font-medium tracking-wide shadow-sm"
        >
          {saving ? (
            <span className="flex items-center gap-2 justify-center"><Loader2 className="w-4 h-4 animate-spin" /> Saving System Updates...</span>
          ) : (
            'Update System Action'
          )}
        </Button>
      </form>
    </div>
  );
}