'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Loader2, Trash2, ArrowLeft, Upload, FileText, CheckCircle2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export default function AddQAPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  
  // Pre-generate record ID so files can upload instantly into their dedicated folder path
  const [recordId] = useState(() => crypto.randomUUID());
  
  // Track uploaded paths and upload states individually
  const [attachments, setAttachments] = useState([]); 
  /* Structure: { id, name, path, progress, status: 'uploading' | 'success' | 'error' } */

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

  // Immediate Background Upload Trigger
  const handleFileChange = async (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    const nonVideoFiles = selectedFiles.filter(file => !file.type.startsWith('video/'));

    if (nonVideoFiles.length === 0) return;

    nonVideoFiles.forEach(async (file) => {
      const fileId = crypto.randomUUID();
      const fileExt = file.name.split('.').pop();
      const generatedName = `${crypto.randomUUID()}.${fileExt}`;
      const filePath = `evidence/${recordId}/${generatedName}`;

      // Initialize localized upload tracking state item
      const newAttachment = {
        id: fileId,
        name: file.name,
        path: filePath,
        progress: 10,
        status: 'uploading'
      };
      setAttachments(prev => [...prev, newAttachment]);

      try {
        // Fast parallel direct stream upload to your bucket folder
        const { error: uploadError } = await supabase.storage
          .from('qaEvidence-attachments')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: true
          });

        if (uploadError) throw uploadError;

        setAttachments(prev => prev.map(item => 
          item.id === fileId ? { ...item, progress: 100, status: 'success' } : item
        ));
        toast.success(`"${file.name}" uploaded successfully.`);

      } catch (err) {
        setAttachments(prev => prev.map(item => 
          item.id === fileId ? { ...item, status: 'error', progress: 0 } : item
        ));
        toast.error(`Failed to upload "${file.name}".`);
      }
    });
  };

  // Immediate Storage Erasure Deletion Action Routine
  const handleCancelOrDeleteAttachment = async (target) => {
    setAttachments(prev => prev.filter(item => item.id !== target.id));

    if (target.status === 'success') {
      const { error } = await supabase.storage
        .from('qaEvidence-attachments')
        .remove([target.path]);
      
      if (!error) {
        toast.success(`Removed "${target.name}".`);
      } else {
        toast.error(`Could not delete "${target.name}" from storage.`);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const isStillUploading = attachments.some(a => a.status === 'uploading');
    if (isStillUploading) {
      toast.error("Please wait for all attachments to finish uploading completely.");
      return;
    }

    setLoading(true);
    const successfulPaths = attachments
      .filter(a => a.status === 'success')
      .map(a => a.path);

    try {
      const { error } = await supabase
        .from('qa_issues')
        .insert([{
          id: recordId,
          ...formData,
          evidence_urls: successfulPaths
        }]);

      if (error) throw error;
      toast.success("QA action entry created successfully.");
      router.push('/quality-assurance');
    } catch (error) {
      toast.error('Error saving QA entry: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md mt-10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Quality Assurance</h2>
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
          <label className="block text-sm font-medium text-gray-700">Action Plan</label>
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
          <label className="block text-sm font-medium text-gray-700">Review Date</label>
          <input
            type="date"
            required
            value={formData.target_date}
            className="mt-1 block w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-gray-900 text-sm"
            onChange={(e) => setFormData({ ...formData, target_date: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Evidence Attachments</label>
          <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 bg-gray-50 text-center relative hover:bg-gray-100 transition">
            <input
              type="file"
              multiple
              accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={handleFileChange}
            />
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-1" />
            <span className="text-xs text-gray-500 font-medium">Drop files here to upload instantly</span>
          </div>

          {attachments.length > 0 && (
            <div className="mt-3 space-y-2 bg-white border border-gray-100 rounded-md p-2">
              {attachments.map((item) => (
                <div key={item.id} className="p-2 bg-gray-50 border rounded text-xs flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="truncate max-w-[70%] font-medium text-gray-700 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-gray-400 shrink-0" /> {item.name}
                    </span>
                    <div className="flex items-center gap-2">
                      {item.status === 'success' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                      {item.status === 'error' && <span className="text-red-500 font-semibold">Failed</span>}
                      <button 
                        type="button" 
                        onClick={() => handleCancelOrDeleteAttachment(item)} 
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
          disabled={loading}
          className="w-full bg-black text-white hover:bg-gray-900 h-10 font-medium shadow-sm"
        >
          {loading ? (
            <span className="flex items-center gap-2 justify-center"><Loader2 className="w-4 h-4 animate-spin" /> Saving System Entry...</span>
          ) : (
            'Save Audit Action'
          )}
        </Button>
      </form>
    </div>
  );
}
