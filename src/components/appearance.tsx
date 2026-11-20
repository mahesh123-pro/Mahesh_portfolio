import { VisitorAnalytics } from "./visitor-analytics";
import styles from "./craft/public-surface.module.scss";
import type { ReactNode } from "react";
import { type EntryData, text } from "@/lib/entry-data";
import { MotionProvider } from "./motion-preferences";
import { SitePreloader } from "./site-preloader";

export function Appearance({
  settings,
  theme,
  animations,
  children,
}: {
  settings?: EntryData;
  theme?: EntryData;
  animations?: EntryData;
  children: ReactNode;
}) {
  const disabled =
    theme?.motion === false ||
    settings?.motionPreference === "Reduced motion" ||
    animations?.enabled === "Off";
  return (
    <MotionProvider data={animations} disabled={disabled}>
      <div
        className={`portfolio-appearance portfolio-redesign ${styles.surface}`}
        data-website-theme={text(settings, "websiteTheme") || "Midnight"}
        data-accent={
          text(settings, "accent") || text(theme, "accent") || "cyan"
        }
        data-body-font={text(settings, "bodyFont") || "Inter"}
        data-heading-font={text(settings, "headingFont") || "Space Grotesk"}
        data-font-size={text(settings, "fontSize") || "Standard"}
        data-content-width={text(settings, "contentWidth") || "Standard"}
        data-corners={text(settings, "corners") || "Soft"}
        data-section-spacing={text(settings, "sectionSpacing") || "Comfortable"}
        data-reading-spacing={text(settings, "readingSpacing") || "Standard"}
        data-button-style={text(settings, "buttonStyle") || "Soft"}
        data-card-style={text(settings, "cardStyle") || "Subtle"}
        data-background-effect={text(settings, "backgroundEffect") || "Glow"}
        data-project-columns={text(settings, "projectColumns") || "Two"}
        data-header-behavior={text(settings, "headerBehavior") || "Normal"}
        data-motion={disabled ? "off" : "on"}
        data-hover-effect={text(animations, "hoverEffect") || "Tilt"}
        data-button-effect={text(animations, "buttonEffect") || "Lift"}
        data-transition-speed={
          text(animations, "transitionSpeed") || "Standard"
        }
        data-transition-easing={text(animations, "easing") || "Ease out"}
        data-hero-entrance={text(animations, "heroEntrance") || "None"}
        data-page-entrance={text(animations, "pageEntrance") || "None"}
        data-entrance-speed={text(animations, "entranceSpeed") || "Standard"}
        data-image-hover={text(animations, "imageHover") || "None"}
        data-navigation-hover={text(animations, "navigationHover") || "Accent"}
        data-hover-distance={text(animations, "hoverDistance") || "Standard"}
        data-scroll-behavior={
          disabled ? "Instant" : text(animations, "scrollBehavior") || "Smooth"
        }
        data-scroll-progress={text(animations, "scrollProgress") || "Show"}
      >
        <SitePreloader
          enabled={animations?.preloader === "On"}
          motionDisabled={disabled}
          name={text(animations, "preloaderTitle") || "Bakki Mahesh"}
          caption={text(animations, "preloaderCaption") || undefined}
          speed={text(animations, "entranceSpeed") || "Standard"}
        >
          <VisitorAnalytics enabled={settings?.privacyAnalytics === true} />
          {children}
        </SitePreloader>
      </div>
    </MotionProvider>
  );
}
