import { Check } from "lucide-react";

export function SkillList({ skills }: { skills: string[] }) {
  return (
    <ul className="skill-list">
      {skills.map((skill) => (
        <li key={skill}>
          <span className="skill-check">
            <Check size={14} />
          </span>
          {skill}
        </li>
      ))}
    </ul>
  );
}
