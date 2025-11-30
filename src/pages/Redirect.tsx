import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

const Redirect = () => {
  const { shortCode } = useParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAndRedirect = async () => {
      if (!shortCode) {
        setError("Invalid short code");
        return;
      }

      try {
        const { data, error } = await supabase
          .from("urls")
          .select("original_url")
          .eq("short_code", shortCode)
          .maybeSingle();

        if (error) throw error;

        if (data?.original_url) {
          window.location.href = data.original_url;
        } else {
          setError("URL not found");
          setTimeout(() => navigate("/"), 3000);
        }
      } catch (err) {
        console.error("Error fetching URL:", err);
        setError("Failed to load URL");
        setTimeout(() => navigate("/"), 3000);
      }
    };

    fetchAndRedirect();
  }, [shortCode, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary via-primary-glow to-accent p-4">
      <div className="text-center text-white">
        {error ? (
          <div>
            <h1 className="text-2xl font-bold mb-2">⚠️ {error}</h1>
            <p className="text-sm opacity-80">Redirecting to homepage...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="text-lg">Redirecting...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Redirect;
