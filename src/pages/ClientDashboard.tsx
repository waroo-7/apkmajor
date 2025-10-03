// src/pages/ClientDashboard.tsx
import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { supabase } from "../supabase";
import Button from "../components/Button";
import Modal from "../components/Modal";

interface Job {
  id: string;
  title: string;
  description: string;
  budget: number;
  created_at: string;
}

export default function ClientDashboard() {
  const { profile } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState<number | "">(0);

  // Fetch jobs created by this client
  const fetchJobs = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("jobs")
      .select("*")
      .eq("client_id", profile?.id)
      .order("created_at", { ascending: false });

    if (error) console.error(error);
    else setJobs(data || []);

    setLoading(false);
  };

  useEffect(() => {
    if (profile) fetchJobs();
  }, [profile]);

  // Create new job
  const handleCreateJob = async () => {
    if (!title || !description || !budget) return alert("All fields required");

    const { error } = await supabase.from("jobs").insert({
      title,
      description,
      budget,
      client_id: profile?.id,
      created_at: new Date().toISOString(),
    });

    if (error) console.error(error);
    else {
      fetchJobs();
      setShowModal(false);
      setTitle("");
      setDescription("");
      setBudget(0);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Client Dashboard</h1>
        <Button onClick={() => setShowModal(true)}>Create Job</Button>
      </div>

      {loading ? (
        <p>Loading jobs...</p>
      ) : jobs.length === 0 ? (
        <p>No jobs yet. Create your first job!</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {jobs.map((job) => (
            <div key={job.id} className="bg-white p-4 rounded-lg shadow-md">
              <h2 className="font-semibold text-lg">{job.title}</h2>
              <p className="text-gray-600 mt-1">{job.description}</p>
              <p className="mt-2 font-bold">${job.budget}</p>
            </div>
          ))}
        </div>
      )}

      {/* Create Job Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Create New Job"
      >
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Job Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 border rounded"
          />
          <textarea
            placeholder="Job Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 border rounded"
          />
          <input
            type="number"
            placeholder="Budget ($)"
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="w-full px-3 py-2 border rounded"
          />
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateJob}>Create</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
