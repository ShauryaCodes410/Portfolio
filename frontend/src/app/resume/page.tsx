import { EXPERIENCE, PROFILE } from "@/content/profile";
import { PROJECTS } from "@/content/projects";
import styles from "./resume.module.css";

export const metadata = { title: "Shaurya Agarwal | Resume" };

export default function Resume() {
  const { degree, school, years } = PROFILE.education;
  return (
    <main className={styles.resume}>
      <article>
        <h1>{PROFILE.name}</h1>
        <p>{PROFILE.role} · Open to internships</p>
        <h2>Education</h2>
        <h3>{degree}</h3>
        <p>{school} · {years}</p>
        <h2>Experience</h2>
        {EXPERIENCE.map(job => (
          <section key={job.id}>
            <h3>{job.role} · {job.organization}</h3>
            <p>{job.location} · {job.start} – {job.end}</p>
            <p>{job.summary}</p>
            <ul>
              {job.contributions.map(item => <li key={item.id}><strong>{item.title}</strong> — {item.description}</li>)}
              {job.fieldExposure?.map(site => <li key={site.location}><strong>{site.location}</strong> — {site.description}</li>)}
            </ul>
          </section>
        ))}
        <h2>Projects</h2>
        {PROJECTS.map(project => (
          <section key={project.id}>
            <h3>{project.title}</h3>
            <p>{project.description}</p>
          </section>
        ))}
      </article>
    </main>
  );
}
