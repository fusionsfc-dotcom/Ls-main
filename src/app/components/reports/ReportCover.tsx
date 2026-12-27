type ReportCoverProps = {
  title: string;
  subtitle: string;
  period: string;
  totalCases: number;
  publishedBy: string;
  disease: string;
  badgeLabel?: string;
};

export function ReportCover({
  title,
  subtitle,
  period,
  totalCases,
  publishedBy,
  disease,
  badgeLabel = 'LS AX Consulting · Cancer Hospital Strategy Report',
}: ReportCoverProps) {
  return (
    <div className="ls-cancer-cover">
      <div className="mb-4">
        <span className="ls-cancer-cover-label">
          {badgeLabel}
        </span>
      </div>
      <h1>{title}</h1>
      <p className="text-base leading-relaxed max-w-3xl">{subtitle}</p>

      <div className="mt-10 pt-8 border-t ls-cancer-cover-rule grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4 text-sm">
        <div>
          <div className="ls-cancer-cover-muted text-xs mb-1">기간</div>
          <div className="font-semibold">{period}</div>
        </div>
        <div>
          <div className="ls-cancer-cover-muted text-xs mb-1">분석 건수</div>
          <div className="font-semibold tabular-nums">{totalCases.toLocaleString()}건</div>
        </div>
        <div className="col-span-2 lg:col-span-1">
          <div className="ls-cancer-cover-muted text-xs mb-1">질환 범위</div>
          <div className="font-semibold leading-snug">{disease}</div>
        </div>
        <div className="col-span-2 lg:col-span-1">
          <div className="ls-cancer-cover-muted text-xs mb-1">발행</div>
          <div className="font-semibold">{publishedBy}</div>
        </div>
      </div>
    </div>
  );
}
