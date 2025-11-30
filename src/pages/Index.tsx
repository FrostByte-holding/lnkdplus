import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Copy, Link2, Zap, Check } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const Index = () => {
  const [url, setUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [isShortening, setIsShortening] = useState(false);

  const generateShortCode = () => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "";
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const fetchOGData = async (url: string) => {
    try {
      console.log('Fetching real OG data for:', url);

      // Call our server-side metadata fetching endpoint
      const response = await fetch('http://localhost:3001/api/fetch-metadata', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      });

      const metadata = await response.json();
      console.log('Received metadata:', metadata);

      return {
        og_title: metadata.og_title,
        og_description: metadata.og_description,
        og_image: metadata.og_image,
        og_type: metadata.og_type || 'website'
      };
    } catch (e) {
      console.error('Error fetching OG data:', e);

      // Fallback to basic data
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split('/').filter(Boolean);

      let defaultTitle = 'LinkedIn Post';
      if (pathParts.includes('in')) {
        defaultTitle = 'LinkedIn Profile';
      } else if (pathParts.includes('articles')) {
        defaultTitle = 'LinkedIn Article';
      }

      return {
        og_title: defaultTitle,
        og_description: 'Professional content on LinkedIn',
        og_image: null,
        og_type: 'website'
      };
    }
  };

  const handleShorten = async () => {
    if (!url) {
      toast.error("Please enter a LinkedIn URL");
      return;
    }

    // Validate it's a LinkedIn URL
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname.toLowerCase();
      
      if (!hostname.includes('linkedin.com')) {
        toast.error("Please enter a valid LinkedIn URL");
        return;
      }
    } catch {
      toast.error("Please enter a valid URL");
      return;
    }

    setIsShortening(true);

    try {
      const shortCode = generateShortCode();

      // First insert the URL
      const { data, error } = await supabase
        .from("urls")
        .insert({
          short_code: shortCode,
          original_url: url.trim(),
        })
        .select();

      if (error) {
        console.error("Supabase error:", error);
        throw error;
      }

      // Then fetch and update OG metadata
      const ogData = await fetchOGData(url.trim());
      await supabase
        .from("urls")
        .update(ogData)
        .eq("short_code", shortCode);

      console.log("Successfully created short URL with OG data:", data);
      const shortened = `https://lnkd.plus/${shortCode}`;
      setShortUrl(shortened);
      setUrl(""); // Clear input field
      toast.success("LinkedIn URL shortened successfully!");
    } catch (error) {
      console.error("Error creating short URL:", error);
      toast.error("Failed to create shortened URL. Please try again.");
    } finally {
      setIsShortening(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleShorten();
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-gradient-to-br from-background via-background to-secondary/30">
      {/* Decorative gradient orbs */}
      <div className="fixed top-20 left-20 w-72 h-72 bg-primary/20 rounded-full blur-[100px] animate-pulse" />
      <div className="fixed bottom-20 right-20 w-96 h-96 bg-accent/20 rounded-full blur-[120px] animate-pulse delay-1000" />
      
      <div className="relative z-10 w-full max-w-3xl space-y-8">
        {/* Header */}
        <div className="text-center space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent shadow-[0_0_40px_hsl(var(--primary-glow)/0.3)] mb-4">
            <Link2 className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            lnkd.plus
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            The LinkedIn URL shortener - Share your profile, posts, and articles with clean, professional links
          </p>
        </div>

        {/* Main Card */}
        <Card className="backdrop-blur-sm bg-card/50 border-primary/10 shadow-[0_8px_32px_hsl(var(--primary)/0.1)] animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
          <CardContent className="p-8 space-y-6">
            {/* Input Section */}
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row gap-3">
                <Input
                  type="url"
                  placeholder="Paste your LinkedIn URL here (profile, post, article, job...)"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="flex-1 h-12 text-base border-primary/20 focus-visible:ring-primary/50 transition-all"
                />
                <Button
                  variant="hero"
                  size="lg"
                  onClick={handleShorten}
                  disabled={isShortening}
                  className="md:w-auto w-full h-12 font-semibold"
                >
                  {isShortening ? (
                    <>
                      <Zap className="animate-spin" />
                      Shortening...
                    </>
                  ) : (
                    <>
                      <Zap />
                      Shorten
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Result Section */}
            {shortUrl && (
              <div className="space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <p className="text-sm font-medium text-muted-foreground">Your shortened URL:</p>
                <div className="flex items-center gap-3 p-4 rounded-lg bg-secondary/50 border border-primary/10">
                  <a
                    href={shortUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 text-primary font-medium hover:underline truncate"
                  >
                    {shortUrl}
                  </a>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopy}
                    className="shrink-0 hover:bg-primary/10"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-500">
          <div className="text-center p-6 rounded-xl bg-card/30 backdrop-blur-sm border border-primary/10">
            <div className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              LinkedIn
            </div>
            <div className="text-sm text-muted-foreground mt-1">Dedicated Shortener</div>
          </div>
          <div className="text-center p-6 rounded-xl bg-card/30 backdrop-blur-sm border border-primary/10">
            <div className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Professional
            </div>
            <div className="text-sm text-muted-foreground mt-1">Clean & Branded</div>
          </div>
          <div className="text-center p-6 rounded-xl bg-card/30 backdrop-blur-sm border border-primary/10">
            <div className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Instant
            </div>
            <div className="text-sm text-muted-foreground mt-1">Free & Fast</div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-16 pb-8 text-center">
          <p className="text-sm text-muted-foreground">
            FrostByte © 2025
          </p>
        </div>
      </div>
    </div>
  );
};

export default Index;
