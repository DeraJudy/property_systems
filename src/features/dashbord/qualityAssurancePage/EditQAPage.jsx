'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Loader2, Trash2, ArrowLeft, Upload, FileText, CheckCircle2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export default function EditQAPage() {
  const router = useRouter();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [users, setUsers] = useState([]);
  const [attachments, setAttachments] = useState([]);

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
        
        const structuralAttachments = (qaData.evidence_urls || []).map(path => ({
          id: crypto.randomUUID(),
          name: path.split('/').pop().substring(36), 
          path: path,
          progress: 100,
          status: 'success'
        }));
        setAttachments(structuralAttachments);
      } else {
        toast.error('Error loading current QA entry configurations.');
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

  // Immediate Background Uploading for New Items
  const handleFileChange = async (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    const nonVideoFiles = selectedFiles.filter(file => !file.type.startsWith('video/'));

    if (nonVideoFiles.length === 0) return;

    nonVideoFiles.forEach(async (file) => {
      const fileId = crypto.randomUUID();
      const fileExt = file.name.split('.').pop();
      const filePath = `evidence/${id}/${crypto.randomUUID()}.${fileExt}`;

      const newAttachment = {
        id: fileId,
        name: file.name,
        path: filePath,
        progress: 15,
        status: 'uploading'
      };
      setAttachments(prev => [...prev, newAttachment]);

      try {
        const { error: uploadError } = await supabase.storage
          .from('qaEvidence-attachments')
          .upload(filePath, file, { cacheControl: '3600', upsert: true });

        if (uploadError) throw uploadError;

        setAttachments(prev => prev.map(item => 
          item.id === fileId ? { ...item, progress: 100, status: 'success' } : item
        ));
        toast.success(`"${file.name}" uploaded successfully.`);
      } catch (err) {
        setAttachments(prev => prev.map(item => 
          item.id === fileId ? { ...item, status: 'error', progress: 0 } : item
        ));
        toast.error(`Failed background upload for "${file.name}".`);
      }
    });
  };

  // Live Storage Deletion Action
  const handleDeleteAttachment = async (target) => {
    if (!confirm(`Permanently drop "${target.name}" from live audit store?`)) return;

    const remainingAttachments = attachments.filter(item => item.id !== target.id);
    setAttachments(remainingAttachments);

    if (target.status === 'success') {
      const { error: storageError } = await supabase.storage.from('qaEvidence-attachments').remove([target.path]);

      if (storageError) {
        toast.error("Failed to delete file from cloud bucket.");
        return;
      }

      // Sync database array field directly so layout remains perfectly updated
      const currentSuccessPaths = remainingAttachments.filter(a => a.status === 'success').map(a => a.path);
      const { error: dbError } = await supabase
        .from('qa_issues')
        .update({ evidence_urls: currentSuccessPaths })
        .eq('id', id);

      if (!dbError) {
        toast.success(`Permanently deleted "${target.name}".`);
      } else {
        toast.error("Database tracking sync error encountered.");
      }
    }
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (attachments.some(a => a.status === 'uploading')) {
      toast.error("Please wait for background file uploads to complete.");
      return;
    }

    setSaving(true);
    const validSuccessPaths = attachments.filter(a => a.status === 'success').map(a => a.path);

    try {
      const { error } = await supabase
        .from('qa_issues')
        .update({
          ...formData,
          evidence_urls: validSuccessPaths
        })
        .eq('id', id);

      if (error) throw error;
      toast.success("QA action record updated successfully.");
      router.push('/quality-assurance');
    } catch (err) {
      toast.error("System update failure: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center mt-20 text-gray-500"><Loader2 className="animate-spin w-6 h-6 mx-auto mb-2" /> Parsing System Layout...</div>;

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

      <form onSubmit={handleUpdateSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Issue</label>
          <textarea
            required
            value={formData.issue}
            className="mt-1 block w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-gray-900 text-sm"
            onChange={(e) => setFormData({ ...formData, issue: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Action Plan</label>
          <textarea
            required
            value={formData.action_plan}
            className="mt-1 block w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-gray-900 text-sm"
            onChange={(e) => setFormData({ ...formData, action_plan: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">RAG Status</label>
            <select
              className="mt-1 block w-full p-2 border border-gray-300 rounded text-sm"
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
              className="mt-1 block w-full p-2 border border-gray-300 rounded text-sm"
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
            className="mt-1 block w-full p-2 border border-gray-300 rounded text-sm"
            onChange={(e) => setFormData({ ...formData, target_date: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Attached Evidence Store</label>
          <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 bg-gray-50 text-center relative hover:bg-gray-100 transition">
            <input
              type="file"
              multiple
              accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={handleFileChange}
            />
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-1" />
            <span className="text-xs text-gray-500 font-medium">Click or drop to immediately append new files</span>
          </div>

          {attachments.length > 0 && (
            <div className="mt-3 space-y-2 bg-white border border-gray-100 rounded p-2">
              {attachments.map((item) => (
                <div key={item.id} className="p-2 bg-gray-50 border rounded text-xs flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="truncate max-w-[70%] font-medium text-gray-700 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-gray-400 shrink-0" /> {item.name}
                    </span>
                    <div className="flex items-center gap-2">
                      {item.status === 'success' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                      <button 
                        type="button" 
                        onClick={() => handleDeleteAttachment(item)} 
                        className="text-gray-400 hover:text-red-600 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-300 ${item.status === 'error' ? 'bg-red-500' : 'bg-black'}`}
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Button
          type="submit"
          disabled={saving}
          className="w-full bg-black text-white hover:bg-gray-900 h-10 font-medium shadow-sm"
        >
          {saving ? (
            <span className="flex items-center gap-2 justify-center"><Loader2 className="w-4 h-4 animate-spin" /> Saving Entries...</span>
          ) : (
            'Update QA Action Record'
          )}
        </Button>
      </form>
    </div>
  );
}