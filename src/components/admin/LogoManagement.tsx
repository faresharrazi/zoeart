import { useRef, useState } from "react";
import { ExternalLink, Loader2, RotateCcw, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { usePageDataFromDB } from "@/hooks/usePageDataFromDB";
import { apiClient, errorMessage } from "@/lib/apiClient";
import { cn } from "@/lib/utils";
import { AdminPage, FormSection } from "./AdminUI";

const MAX_LOGO_SIZE = 4 * 1024 * 1024; // matches the server upload limit

type LogoSetting = "logoUrl" | "logoLightUrl";

/** Preview, upload and reset for one of the two logos. */
const LogoField = ({
  setting,
  label,
  dark,
}: {
  setting: LogoSetting;
  label: string;
  /** Preview on a dark background (the white logo) */
  dark?: boolean;
}) => {
  const { homeSettings, siteLogo, refreshPageData } = usePageDataFromDB();
  const { toast } = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const uploaded = Boolean(homeSettings?.[setting]);
  const preview = dark ? (siteLogo.light ?? siteLogo.main) : siteLogo.main;
  const whitened = dark && !siteLogo.light;

  const save = async (url: string | null, done: string) => {
    await apiClient.updatePageContent("home", { content: { [setting]: url } });
    await refreshPageData();
    toast({ title: done });
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_LOGO_SIZE) {
      toast({
        title: "Logo too large",
        description: "Please use an image under 4 MB.",
        variant: "destructive",
      });
      return;
    }
    setBusy(true);
    try {
      const response = await apiClient.uploadImage(file, "logo");
      await save(response.file.url, "Logo updated on the website");
    } catch (error) {
      toast({
        title: "Couldn't upload the logo",
        description: errorMessage(error, "Please try again."),
        variant: "destructive",
      });
    } finally {
      setBusy(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const reset = async () => {
    setBusy(true);
    try {
      await save(
        null,
        dark ? "White logo removed" : "The original logo is back on the website"
      );
    } catch (error) {
      toast({
        title: "Couldn't reset the logo",
        description: errorMessage(error, "Please try again."),
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div
        className={cn(
          "flex h-36 items-center justify-center rounded-lg border p-6",
          dark ? "bg-neutral-800" : "bg-white"
        )}
      >
        <img
          src={preview}
          alt={`${label} preview`}
          className={cn(
            "max-h-full max-w-full object-contain",
            whitened && "brightness-0 invert",
            siteLogo.pending && "invisible"
          )}
        />
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => fileInput.current?.click()}
        >
          {busy ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <Upload aria-hidden="true" />
          )}
          {uploaded ? "Replace" : "Upload new"}
        </Button>
        {uploaded && (
          <Button type="button" variant="ghost" disabled={busy} onClick={reset}>
            <RotateCcw aria-hidden="true" />
            {dark ? "Remove" : "Use the original logo"}
          </Button>
        )}
      </div>
      <p className="text-xs text-mist">
        A PNG with a transparent background works best. Empty space around the
        logo is cut off automatically. Max 4 MB.
      </p>
    </div>
  );
};

/** The gallery's own logo, shown in the header, the footer and the admin. */
const LogoManagement = () => (
  <AdminPage
    title="Logo"
    description="The gallery's logo at the top and bottom of every page. Changes show on the website straight away."
    actions={
      <Button variant="outline" asChild>
        <a href="/" target="_blank" rel="noopener noreferrer">
          <ExternalLink aria-hidden="true" />
          View website
        </a>
      </Button>
    }
  >
    <div className="space-y-10 pt-2">
      <FormSection
        title="Logo"
        description="Used in the menu bar, the footer and the admin. Use a dark logo: it sits on the light background of the pages."
      >
        <LogoField setting="logoUrl" label="Logo" />
      </FormSection>
      <FormSection
        title="White logo"
        description="Shown in the menu bar over the home page photos, before the visitor scrolls. Optional: without one, the logo above is shown in white."
      >
        <LogoField setting="logoLightUrl" label="White logo" dark />
      </FormSection>
    </div>
  </AdminPage>
);

export default LogoManagement;
