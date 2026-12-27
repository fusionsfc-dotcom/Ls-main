type ReportHeroProps = {
  title: string;
  subtitle: string;
  period: string;
  totalCases: number;
  publishedBy: string;
  publishedAt: string;
  disease: string;
};

export function ReportHero({
  title,
  subtitle,
  period,
  totalCases,
  publishedBy,
  publishedAt,
  disease,
}: ReportHeroProps) {
  return (
    <section className="ls-cancer-cover max-w-4xl mx-auto">
      <div>
        <div className="mb-4">
          <span className="ls-cancer-cover-label">
            {disease} PVM 리포트
          </span>
        </div>
        <h1 className="whitespace-pre-line">
          {title}
        </h1>
        <p className="text-base leading-relaxed max-w-3xl">{subtitle}</p>

        <div className="mt-10 pt-8 border-t ls-cancer-cover-rule grid grid-cols-2 sm:grid-cols-4 gap-6 text-sm">
          <div>
            <div className="ls-cancer-cover-muted text-xs mb-1">기간</div>
            <div className="font-semibold">{period}</div>
          </div>
          <div>
            <div className="ls-cancer-cover-muted text-xs mb-1">분석 건수</div>
            <div className="font-semibold tabular-nums">{totalCases.toLocaleString()}건</div>
          </div>
          <div>
            <div className="ls-cancer-cover-muted text-xs mb-1">발행</div>
            <div className="font-semibold">{publishedBy}</div>
          </div>
          <div>
            <div className="ls-cancer-cover-muted text-xs mb-1">발행일</div>
            <div className="font-semibold tabular-nums">{publishedAt}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
