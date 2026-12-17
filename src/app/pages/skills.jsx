import React, { useMemo } from "react";
import { MagicCard } from "@/components/magicui/magic-card";
import { useConfig } from "@/context/ConfigContext";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import { Cpu, Layers } from "lucide-react";

/** A single skill: its real logo plus its name. Nothing else. */
const SkillChip = ({ skill }) => (
  <span
    title={skill.useCase ? `${skill.name} — ${skill.useCase}` : skill.name}
    className="skill-chip inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full"
  >
    <span className="w-6 h-6 rounded-full bg-white/[0.06] border border-white/10 p-1 flex items-center justify-center shrink-0">
      {skill.icon ? (
        <img
          src={skill.icon}
          alt=""
          className="w-full h-full object-contain"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      ) : (
        <Cpu size={14} className="text-amber-400" />
      )}
    </span>
    <span className="text-xs sm:text-[13px] font-semibold leading-none">
      {skill.name}
    </span>
  </span>
);

const SkillsSection = () => {
  const { config, loading } = useConfig();
  const skillsConfig = config.skills;

  const allSkills = skillsConfig?.technicalSkills || [];

  // Group skills by their category, following the configured category order
  // and appending any category that only appears on a skill.
  const groups = useMemo(() => {
    const order = (skillsConfig?.categories || []).map((c) => c.category);
    const byCategory = new Map();

    for (const skill of allSkills) {
      const key = skill.category || "Other";
      if (!byCategory.has(key)) byCategory.set(key, []);
      byCategory.get(key).push(skill);
    }

    const ordered = [];
    for (const name of order) {
      if (byCategory.has(name)) {
        ordered.push({ name, skills: byCategory.get(name) });
        byCategory.delete(name);
      }
    }
    for (const [name, skills] of byCategory) ordered.push({ name, skills });
    return ordered;
  }, [allSkills, skillsConfig]);

  if (loading || !skillsConfig) {
    return <div className="text-white text-center py-6">Loading Skills...</div>;
  }

  return (
    <div className="text-white">
      <MagicCard
        gradientSize={400}
        gradientFrom="#d97706"
        gradientTo="#fbbf24"
        className="rounded-2xl glass xl:p-8 py-6 px-4"
      >
        <SectionHeading
          eyebrow={skillsConfig.sectionTitle || "My Expertise"}
          icon={Layers}
          title={skillsConfig.headline || "Technical & Data Engineering"}
          description={skillsConfig.description}
        />

        <RevealGroup className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-4">
          {groups.map((group) => (
            <RevealItem key={group.name}>
              <div className="card-surface h-full p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3 mb-3.5">
                  <h3 className="text-sm sm:text-base font-bold section-title">
                    {group.name}
                  </h3>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500 dark:text-amber-300 border border-amber-500/30 shrink-0">
                    {group.skills.length}{" "}
                    {group.skills.length === 1 ? "skill" : "skills"}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {group.skills.map((skill, i) => (
                    <SkillChip key={`${skill.name}-${i}`} skill={skill} />
                  ))}
                </div>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </MagicCard>
    </div>
  );
};

export default SkillsSection;
