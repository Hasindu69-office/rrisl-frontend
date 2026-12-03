import GradientTitle from '../ui/GradientTitle';
import DepartmentAnimatedSection from '../department/DepartmentAnimatedSection';
import BoardEmptyState from './BoardEmptyState';
import BoardMemberCard from './BoardMemberCard';

interface BoardMemberCardData {
  name: string;
  descriptor?: string;
  organizationLines?: string[];
  imageSrc: string;
  imageAlt: string;
}

interface BoardMembersSectionProps {
  title: {
    part1: string;
    part2: string;
  };
  members: BoardMemberCardData[];
  emptyStateTitle?: string;
  emptyStateDescription?: string;
}

export default function BoardMembersSection({
  title,
  members,
  emptyStateTitle,
  emptyStateDescription,
}: BoardMembersSectionProps) {
  return (
    <section className="bg-white px-4 py-16 md:px-6 md:py-20 lg:px-36 lg:py-24">
      <DepartmentAnimatedSection className="mx-auto w-full max-w-[1480px]">
        <div className="flex justify-center text-center" data-department-reveal>
          <GradientTitle
            part1={title.part1}
            part2={title.part2}
            lineBreak={false}
            part1Color="dark-green"
            size="custom"
            customSize="clamp(32px, 4vw, 48px)"
            align="center"
            className="font-semibold leading-[1.2]"
          />
        </div>

        {members.length === 0 ? (
          <div className="mt-10 md:mt-12" data-department-reveal>
            <BoardEmptyState
              title={emptyStateTitle}
              description={emptyStateDescription}
            />
          </div>
        ) : (
          <div className="mx-auto mt-10 grid max-w-[1450px] grid-cols-2 gap-x-4 gap-y-5 md:mt-12 md:gap-x-6 md:gap-y-6 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-8">
            {members.map((member) => (
              <div key={member.name} data-department-reveal>
                <BoardMemberCard member={member} outlineText="Board" />
              </div>
            ))}
          </div>
        )}
      </DepartmentAnimatedSection>
    </section>
  );
}
