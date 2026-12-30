import { assetUrl } from "../utils/assets";

type Props = { isDark: boolean; onToggle: () => void };

export default function ThemeToggle({ isDark, onToggle }: Props) {
  const iconTheme = isDark ? "light" : "dark";

  return (
    <div className="theme-toggle">
      <img className="theme-icon" src={assetUrl(`assets/images/icon-sun-${iconTheme}.svg`)} alt="" />
      <label className="switch">
        <input
          type="checkbox"
          role="switch"
          aria-label="Dark mode"
          checked={isDark}
          onChange={onToggle}
        />
        <span className="slider" aria-hidden="true" />
      </label>
      <img className="theme-icon" src={assetUrl(`assets/images/icon-moon-${iconTheme}.svg`)} alt="" />
    </div>
  );
}
