import { Page } from '../components/GameButton.jsx';
import SettingsPanel from '../components/SettingsPanel.jsx';

export default function Settings({ settings, change, onReset, testSound, back }) {
  return (
    <Page title="Settings" onBack={back}>
      <SettingsPanel settings={settings} change={change} onReset={onReset} testSound={testSound} />
    </Page>
  );
}
