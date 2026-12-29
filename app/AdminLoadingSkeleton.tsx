function Block({ className = '' }: { className?: string }) {
  return <span className={`adminPremiumSkeleton ${className}`.trim()} aria-hidden="true" />;
}

export default function AdminLoadingSkeleton() {
  return <main className="adminPremiumLoading" aria-label="Loading admin control centre" role="status">
    <aside className="adminPremiumLoadingSidebar">
      <div className="adminPremiumLoadingBrand"><Block className="adminLoadingMark" /><Block className="adminLoadingBrandText" /></div>
      <Block className="adminLoadingWorkspace" />
      {Array.from({ length: 3 }, (_, group) => <div className="adminLoadingNavGroup" key={group}><Block className="adminLoadingNavLabel" />{Array.from({ length: group === 1 ? 5 : 3 }, (_, item) => <Block className={`adminLoadingNavItem ${group === 0 && item === 0 ? 'selected' : ''}`} key={item} />)}</div>)}
    </aside>
    <section className="adminPremiumLoadingMain">
      <header className="adminLoadingHeader"><div><Block className="adminLoadingKicker" /><Block className="adminLoadingTitle" /></div><div className="adminLoadingHeaderActions"><Block className="adminLoadingLive" /><Block className="adminLoadingSearch" /><Block className="adminLoadingHeaderButton" /></div></header>
      <div className="adminLoadingIntro"><div><Block className="adminLoadingKicker" /><Block className="adminLoadingIntroText" /></div><Block className="adminLoadingLive" /></div>
      <div className="adminLoadingStatGrid">{Array.from({ length: 4 }, (_, index) => <article className="adminLoadingStatCard" key={index}><Block className="adminLoadingKicker" /><Block className="adminLoadingMetric" /><Block className="adminLoadingMeta" /></article>)}</div>
      <div className="adminLoadingPanels"><section className="adminLoadingPanel adminLoadingChartPanel"><Block className="adminLoadingKicker" /><Block className="adminLoadingPanelTitle" /><Block className="adminLoadingChart" /></section><section className="adminLoadingPanel"><Block className="adminLoadingKicker" /><Block className="adminLoadingPanelTitle adminLoadingPanelTitleShort" /><Block className="adminLoadingDonut" />{Array.from({ length: 4 }, (_, index) => <Block className="adminLoadingLegend" key={index} />)}</section></div>
    </section>
  </main>;
}
