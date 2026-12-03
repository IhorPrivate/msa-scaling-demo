import { useEdgeStatus } from '../hooks/useEdgeStatus';

/** Application title and where the API calls go. */
export function Header() {
  const { edgeLabel, pollingLabel } = useEdgeStatus();
  return (
    <header className="header">
      <h1 className="header__title">ScaleShop — лабораторія масштабування</h1>
      <p className="header__status">
        Запити йдуть через edge <span className="header__edge">{edgeLabel}</span>, оновлення кожні {pollingLabel}
      </p>
    </header>
  );
}
