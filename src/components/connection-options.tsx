import {
  ArrowUpRight,
  MessageSquare,
  BriefcaseBusiness,
  CalendarDays,
} from "@/components/icons";
import styles from "./connections.module.scss";
export function ConnectionOptions() {
  return (
    <nav className={styles.options} aria-label="Ways to connect">
      {[
        {
          href: "/start-project",
          title: "Start a project",
          description: "Tell me what you want to build.",
          Icon: BriefcaseBusiness,
        },
        {
          href: "/feedback",
          title: "Share feedback",
          description: "A suggestion, an issue, or a useful observation.",
          Icon: MessageSquare,
        },
        {
          href: "/meet",
          title: "Request a meeting",
          description: "Suggest a time to talk.",
          Icon: CalendarDays,
        },
      ].map(({ href, title, description, Icon }) => (
        <a href={href} key={href}>
          <Icon size={19} aria-hidden="true" />
          <div>
            <strong>{title}</strong>
            <span>{description}</span>
          </div>
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      ))}
    </nav>
  );
}
