// src/contexts/AuthContext.tsx
import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { supabase } from "../supabase";
import type { Profile, UserRole } from "../types";
import type { User as SupabaseUser } from "@supabase/supabase-js";

interface AuthContextType {
  user: SupabaseUser | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    country: string,
    phone: string,
    role: UserRole
  ) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch profile from Supabase
  const fetchProfile = async (userId: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      console.error("Error fetching profile:", error.message);
      
      // Check if it's a schema error
      if (error.message.includes("onboarding_completed") || error.message.includes("schema cache")) {
        alert("⚠️ DATABASE SETUP REQUIRED\n\nYour Supabase database is missing the required table structure.\n\nPlease run the SQL script from 'database_setup.sql' in your Supabase SQL Editor:\n\n1. Go to: https://supabase.com/dashboard/project/kwtcfiudoruioumizllu/sql\n2. Copy and paste the SQL from database_setup.sql\n3. Click Run\n\nThen refresh this page.");
      }
      
      setUser(null);
      setProfile(null);
    } else if (data) {
      setUser({ id: data.id, email: data.email } as SupabaseUser);
      setProfile({
        id: data.id,
        email: data.email,
        role: data.role,
        firstName: data.first_name,
        lastName: data.last_name,
        phone: data.phone ?? "",
        country: data.country ?? "",
        profilePhotoUrl: data.profile_photo_url ?? "",
        bio: data.bio ?? "",
        preferredSkills: data.preferred_skills ?? [],
        onboardingCompleted: data.onboarding_completed ?? false,
        createdAt: data.created_at,
        updatedAt: data.updated_at ?? data.created_at,
      });
    }
    setLoading(false);
  };

  // Listen for auth changes
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        fetchProfile(data.session.user.id);
      } else {
        setUser(null);
        setProfile(null);
        setLoading(false);
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.user) fetchProfile(session.user.id);
        else {
          setUser(null);
          setProfile(null);
        }
      }
    );

    return () => authListener.subscription.unsubscribe();
  }, []);

  // Sign in
  const signIn = async (email: string, password: string) => {
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    if (data.user) await fetchProfile(data.user.id);
    setLoading(false);
  };

  // Sign up
  const signUp = async (
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    country: string,
    phone: string,
    role: UserRole
  ) => {
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;

    if (data.user) {
      // Check if profile already exists
      const { data: existingProfile } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", data.user.id)
        .maybeSingle();

      // Only insert if profile doesn't exist
      if (!existingProfile) {
        const { error: profileError } = await supabase.from("profiles").insert({
          id: data.user.id,
          email,
          first_name: firstName,
          last_name: lastName,
          phone,
          country,
          role,
          onboarding_completed: false,
          created_at: new Date().toISOString(),
        });

        if (profileError) {
          console.error("Error creating profile:", profileError.message);
          
          // Check if it's a schema error (not duplicate key)
          if (profileError.message.includes("onboarding_completed") || profileError.message.includes("schema cache")) {
            alert("⚠️ DATABASE SETUP REQUIRED\n\nYour Supabase database is missing the required table structure.\n\nPlease run the SQL script from 'database_setup.sql' in your Supabase SQL Editor:\n\n1. Go to: https://supabase.com/dashboard/project/kwtcfiudoruioumizllu/sql\n2. Copy and paste the SQL from database_setup.sql\n3. Click Run\n\nThen refresh this page.");
          }
        }
      }
      
      // Fetch the profile (whether it existed or was just created)
      await fetchProfile(data.user.id);
    }

    setLoading(false);
  };

  // Sign out
  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  };

  // Update profile
  const updateProfile = async (updates: Partial<Profile>) => {
    if (!profile) return;

    const mappedUpdates: any = {
      ...(updates.firstName && { first_name: updates.firstName }),
      ...(updates.lastName && { last_name: updates.lastName }),
      ...(updates.phone && { phone: updates.phone }),
      ...(updates.country && { country: updates.country }),
      ...(updates.profilePhotoUrl && {
        profile_photo_url: updates.profilePhotoUrl,
      }),
      ...(updates.bio && { bio: updates.bio }),
      ...(updates.preferredSkills && {
        preferred_skills: updates.preferredSkills,
      }),
      ...(updates.onboardingCompleted !== undefined && {
        onboarding_completed: updates.onboardingCompleted,
      }),
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("profiles")
      .update(mappedUpdates)
      .eq("id", profile.id)
      .select("*")
      .single();

    if (error) console.error("Error updating profile:", error.message);
    else await fetchProfile(profile.id);
  };

  return (
    <AuthContext.Provider
      value={{ user, profile, loading, signIn, signUp, signOut, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
