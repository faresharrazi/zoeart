import { usePageDataFromDB } from "@/hooks/usePageDataFromDB";
import { imageUrl } from "@/lib/images";
import { DEFAULT_LOGO, DEFAULT_LOGO_LIGHT } from "@/lib/logo";
import { cn } from "@/lib/utils";

/**
 * The gallery's logo as set in the admin. `light` is the white version for
 * dark backgrounds; without an uploaded one, the main logo is turned white.
 * Size it with a height class; the width follows the logo's shape.
 */
const Logo = ({
  light = false,
  className,
}: {
  light?: boolean;
  className?: string;
}) => {
  const { siteLogo } = usePageDataFromDB();
  const src = light ? (siteLogo.light ?? siteLogo.main) : siteLogo.main;
  const whiten = light && !siteLogo.light;
  const isDefault = src === DEFAULT_LOGO || src === DEFAULT_LOGO_LIGHT;

  return (
    <img
      src={imageUrl(src, { height: 160, trim: true })}
      alt=""
      // The default logo's size reserves its space before it loads
      {...(isDefault && { width: 245, height: 144 })}
      className={cn(
        "w-auto object-contain",
        whiten && "brightness-0 invert",
        siteLogo.pending && "invisible",
        className
      )}
    />
  );
};

export default Logo;
