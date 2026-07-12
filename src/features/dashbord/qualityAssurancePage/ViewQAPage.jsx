'use client';
import { useEffect, useState } from 'react';
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { 
  Edit, Trash2, Plus, Loader2, FileText 
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function ViewQAPage() {
  const router = useRouter();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchIssues = async () => {
    const { data, error } = await supabase
      .from('qa_issues')
      .select('*')
      .order('target_date', { ascending: true });
    if (!error) setIssues(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  const handleDelete = async (id, filePaths) => {
    if (!confirm('Are you sure you want to delete this audit record?')) return;

    try {
      // 1. Delete associated files from the correct bucket
      if (filePaths && filePaths.length > 0) {
        await supabase.storage.from('qaEvidence-attachments').remove(filePaths);
      }

      // 2. Delete DB Row
      const { error } = await supabase.from('qa_issues').delete().eq('id', id);
      if (error) throw error;

      fetchIssues();
    } catch (error) {
      alert('Error deleting item: ' + error.message);
    }
  };

  const getRagBadge = (status) => {
    const styles = {
      Red: 'bg-red-100 text-red-800 border border-red-300',
      Amber: 'bg-amber-100 text-amber-800 border border-amber-300',
      Green: 'bg-green-100 text-green-800 border border-green-300',
    };
    return <span className={`px-2 py-1 rounded text-xs font-bold ${styles[status]}`}>{status}</span>;
  };

  if (loading) {
    return (
      <div className="text-center mt-20 text-gray-500 flex items-center justify-center gap-2">
        <Loader2 className="animate-spin w-5 h-5" /> Reading Audit Framework...
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Audit-Grade QA Framework</h1>

        <Button
          onClick={() => router.push(`/quality-assurance/addQA`)}
          className="bg-black hover:bg-gray-800 text-white font-black text-xs uppercase tracking-wider px-4 py-2 rounded-xl flex items-center gap-1.5 transition-all shadow-sm"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Add QA Entry</span>
        </Button>
      </div>

      <div className="overflow-x-auto shadow-md rounded-lg border border-gray-100">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3">RAG</th>
              <th className="px-4 py-3">Issue</th>
              <th className="px-4 py-3">What are we doing about it</th>
              <th className="px-4 py-3">Owner</th>
              <th className="px-4 py-3">Target Date</th>
              <th className="px-4 py-3">Evidence</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {issues.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-10 text-gray-400 italic">
                  No quality assurance entries logged yet.
                </td>
              </tr>
            ) : (
              issues.map((item) => (
                <tr key={item.id} className="bg-white border-b hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4 align-middle">{getRagBadge(item.rag_status)}</td>
                  <td className="px-4 py-4 font-medium text-gray-950 whitespace-pre-wrap max-w-xs">{item.issue}</td>
                  <td className="px-4 py-4 whitespace-pre-wrap max-w-sm">{item.action_plan}</td>
                  <td className="px-4 py-4 font-semibold text-gray-700">{item.owner}</td>
                  <td className="px-4 py-4 text-red-700 font-bold whitespace-nowrap">{item.target_date}</td>
                  <td className="px-4 py-4">
                    {item.evidence_urls?.length > 0 ? (
                      <div className="flex flex-col gap-1">
                        {item.evidence_urls.map((path, index) => {
                          const { data } = supabase.storage.from('qaEvidence-attachments').getPublicUrl(path);
                          return (
                            <a
                              key={index}
                              href={data.publicUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-blue-600 underline hover:text-blue-800 font-medium whitespace-nowrap"
                            >
                              <FileText className="w-3.5 h-3.5 text-gray-400" />
                              Doc {index + 1}
                            </a>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400 italic whitespace-nowrap">No proof attached</span>
                    )}
                  </td>
                  <td className="px-4 py-4 align-middle">
                    <div className="flex items-center justify-center gap-2">
                      {/* Edit Button with Lucide Icon */}
                      <Button
                        variant="outline"
                        size="icon"
                        title="Edit entry"
                        onClick={() => router.push(`/quality-assurance/${item.id}/editQA`)}
                        className="h-8 w-8 text-gray-600 border-gray-200 hover:bg-gray-50 hover:text-indigo-600"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>

                      {/* Delete Button with Lucide Icon */}
                      <Button
                        variant="outline"
                        size="icon"
                        title="Delete entry"
                        onClick={() => handleDelete(item.id, item.evidence_urls)}
                        className="h-8 w-8 text-gray-600 border-gray-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}