import { Download, Mail, Printer, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

export const DownloadSection = () => {

  const handleDownloadPDF = () => {
    const link = document.createElement('a');
    link.href = '/workcentral-corporate-profile.pdf';
    link.download = 'WorkCentral-Corporate-Profile.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("PDF downloaded successfully!");
  };

  const handleEmailProfile = () => {
    const subject = encodeURIComponent("WorkCentral Corporate Profile");
    const body = encodeURIComponent("Please find our corporate profile at: " + window.location.href);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const handlePrint = () => {
    window.open('/workcentral-corporate-profile.pdf', '_blank');
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'WorkCentral Corporate Profile',
          text: 'Check out WorkCentral - Your Complete Business Solution Partner',
          url: window.location.href
        });
      } catch (error) {
        // User cancelled share
      }
    } else {
      // Fallback: copy to clipboard
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  return (
    <Card className="bg-gradient-to-br from-primary/5 to-secondary/5">
      <CardHeader>
        <CardTitle>Download Corporate Profile</CardTitle>
        <CardDescription>
          Get our complete corporate profile for offline sharing and presentations
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-3">
        <Button onClick={handleDownloadPDF} className="gap-2">
          <Download className="h-4 w-4" />
          Download PDF
        </Button>
        <Button onClick={handleEmailProfile} variant="outline" className="gap-2">
          <Mail className="h-4 w-4" />
          Email Profile
        </Button>
        <Button onClick={handlePrint} variant="outline" className="gap-2">
          <Printer className="h-4 w-4" />
          Print
        </Button>
        <Button onClick={handleShare} variant="outline" className="gap-2">
          <Share2 className="h-4 w-4" />
          Share
        </Button>
      </CardContent>
    </Card>
  );
};
