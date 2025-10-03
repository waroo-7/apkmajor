// src/pages/ExplorePage.tsx
import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { supabase } from "../supabase";
import { Star, MapPin } from "lucide-react";
import Button from "../components/Button";

interface Freelancer {
  id: string;
  first_name: string;
  last_name: string;
  role: "freelancer";
  location?: string;
  rating?: number;
  hourlyRate?: number;
  skills?: string[];
  bio?: string;
  avatar?: string;
}

interface Job {
  id: string;
  title: string;
  description: string;
  budget: number;
  client_id: string;
  created_at: string;
}

export default function ExplorePage() {
  const { profile } = useAuth();
  const [freelancers, setFreelancers] = useState<Freelancer[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Fetch freelancers
  const fetchFreelancers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("role", "freelancer");

    if (error) console.error(error);
    else setFreelancers(data || []);

    setLoading(false);
  };

  // Fetch jobs
  const fetchJobs = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("jobs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) console.error(error);
    else setJobs(data || []);

    setLoading(false);
  };

  useEffect(() => {
    if (!profile) return;
    if (profile.role === "client") fetchFreelancers();
    else fetchJobs();
  }, [profile]);

  // Filter freelancers
  const filteredFreelancers = freelancers.filter((f) => {
    const matchesSearch =
      f.first_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.last_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (f.skills || []).some((skill) =>
        skill.toLowerCase().includes(searchQuery.toLowerCase())
      );
    const matchesCategory =
      selectedCategory === "all" || (f.skills || []).includes(selectedCategory);
    return matchesSearch && matchesCategory;
  });

  // Filter jobs
  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  if (!profile) return <p>Loading profile...</p>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">
        {profile.role === "client" ? "Explore Freelancers" : "Explore Jobs"}
      </h1>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder={
              profile.role === "client"
                ? "Search freelancers by name or skills..."
                : "Search jobs by title or description..."
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border rounded"
          />
        </div>

        {profile.role === "client" && (
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border rounded"
          >
            <option value="all">All Categories</option>
            <option value="Design">Design</option>
            <option value="Development">Development</option>
            <option value="Writing">Writing</option>
            <option value="Video">Video & Animation</option>
            <option value="Marketing">Marketing</option>
          </select>
        )}
      </div>

      {/* Content Grid */}
      {loading ? (
        <p>Loading...</p>
      ) : profile.role === "client" ? (
        filteredFreelancers.length === 0 ? (
          <p>No freelancers found.</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFreelancers.map((f) => (
              <div key={f.id} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center mb-4">
                  <img
                    src={
                      f.avatar ||
                      `https://ui-avatars.com/api/?name=${f.first_name}+${f.last_name}`
                    }
                    alt={f.first_name}
                    className="w-16 h-16 rounded-full mr-4 object-cover"
                  />
                  <div>
                    <h3 className="text-xl font-bold">
                      {f.first_name} {f.last_name}
                    </h3>
                    <p className="text-gray-600">{f.role}</p>
                  </div>
                </div>
                {f.location && (
                  <p className="text-sm text-gray-500 flex items-center">
                    <MapPin className="w-4 h-4 mr-1" /> {f.location}
                  </p>
                )}
                {f.bio && <p className="mt-2 text-gray-600">{f.bio}</p>}
                {f.hourlyRate && (
                  <p className="mt-2 font-semibold">Hourly: ${f.hourlyRate}</p>
                )}
                {f.rating && (
                  <p className="mt-1 flex items-center">
                    <Star className="w-4 h-4 text-yellow-500 mr-1" /> {f.rating}
                  </p>
                )}
              </div>
            ))}
          </div>
        )
      ) : filteredJobs.length === 0 ? (
        <p>No jobs found.</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredJobs.map((job) => (
            <div key={job.id} className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold">{job.title}</h3>
              <p className="text-gray-600 mt-1">{job.description}</p>
              <p className="mt-2 font-semibold">Budget: ${job.budget}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
