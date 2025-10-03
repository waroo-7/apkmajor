import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { supabase } from "../supabase";
import Button from "../components/Button";
import Modal from "../components/Modal";

interface Gig {
  id: string;
  title: string;
  description: string;
  rate: number; // Make sure this matches your DB column
  created_at: string;
}

export default function FreelancerDashboard() {
  const { profile } = useAuth();
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [rate, setRate] = useState<string>("");

  const fetchGigs = async () => {
    if (!profile) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("gigs")
      .select("*")
      .eq("freelancer_id", profile.id)
      .order("created_at", { ascending: false });

    if (error) console.error(error);
    else setGigs(data || []);

    setLoading(false);
  };

  useEffect(() => {
    fetchGigs();
  }, [profile]);

  const handleCreateGig = async () => {
    if (!title || !description || !rate) return alert("All fields required");

    const { error } = await supabase.from("gigs").insert({
      title,
      description,
      rate: Number(rate),
      freelancer_id: profile?.id,
      created_at: new Date().toISOString(),
    });

    if (error) console.error(error);
    else {
      fetchGigs();
      setShowModal(false);
      setTitle("");
      setDescription("");
      setRate("");
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setTitle("");
    setDescription("");
    setRate("");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Freelancer Dashboard</h1>
        <Button onClick={() => setShowModal(true)}>Create Gig</Button>
      </div>

      {loading ? (
        <p>Loading gigs...</p>
      ) : gigs.length === 0 ? (
        <div className="text-center py-12">
          <p className="mb-4 text-gray-600">
            No gigs yet. Create your first gig!
          </p>
          <Button onClick={() => setShowModal(true)}>Create Gig</Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {gigs.map((gig) => (
            <div key={gig.id} className="bg-white p-4 rounded-lg shadow-md">
              <h2 className="font-semibold text-lg">{gig.title}</h2>
              <p className="text-gray-600 mt-1">{gig.description}</p>
              <p className="mt-2 font-bold">${gig.rate}</p>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={handleCloseModal}
        title="Create New Gig"
      >
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Gig Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 border rounded"
          />
          <textarea
            placeholder="Gig Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 border rounded"
          />
          <input
            type="number"
            placeholder="Rate ($)"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full px-3 py-2 border rounded"
          />
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button onClick={handleCreateGig}>Create</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
