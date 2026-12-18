import { useSettings } from '../../context/SettingsContext';
import type { ThemeName } from '../../models/types';
import './Settings.scss';

const THEMES: Array<{ value: ThemeName; label: string }> = [
  { value: 'default', label: 'Default' },
  { value: 'night', label: 'Night' },
  { value: 'amoledblack', label: 'Black (AMOLED)' },
];

export function Settings() {
  const { settings, toggleSettings, toggleOpenLinksInNewTab, setTheme, setFont, setSpacing } = useSettings();

  return (
    <div id="popup1" className="overlay hn-settings" role="dialog" aria-label="Settings">
      <div className="popup">
        <h1>Settings</h1>
        <hr />
        <button type="button" className="close" aria-label="Close settings" onClick={toggleSettings}>
          &times;
        </button>
        <div className="content">
          <div className="control-section">
            <h2>Links</h2>
            <label>
              <input
                type="checkbox"
                checked={settings.openLinkInNewTab}
                onChange={toggleOpenLinksInNewTab}
              />{' '}
              Open links in a new tab
            </label>
          </div>
          <div className="theme-controls">
            <div className="control-section">
              <h2>Select a theme</h2>
              {THEMES.map((option) => (
                <div key={option.value}>
                  <label>
                    <input
                      name="theme"
                      type="radio"
                      value={option.value}
                      checked={settings.theme === option.value}
                      onChange={() => setTheme(option.value)}
                    />{' '}
                    {option.label}
                  </label>
                </div>
              ))}
            </div>
            <div className="control-section">
              <h2>Change Font</h2>
              <div>
                <label>
                  Font size:
                  <input
                    min={1}
                    value={settings.titleFontSize}
                    name="titleFontSize"
                    type="number"
                    onChange={(e) => setFont(e.target.value)}
                  />
                </label>
              </div>
              <div>
                <label>
                  List spacing:
                  <input
                    min={0}
                    value={settings.listSpacing}
                    name="listSpacing"
                    type="number"
                    onChange={(e) => setSpacing(e.target.value)}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
