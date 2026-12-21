import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Box,
  Button,
  Heading,
  HelperMessage,
  Inline,
  Label,
  Link,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Text,
  Textfield,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const cardStyle = {
  borderColor: 'color.border',
  borderStyle: 'solid',
  borderWidth: 'border.width',
  borderRadius: 'border.radius',
  padding: 'space.300',
};

function Field({ id, label, help, value, onChange, width }) {
  return (
    <Stack space="space.050">
      <Label labelFor={id}>{label}</Label>
      <Textfield id={id} name={id} value={value} onChange={(e) => onChange(e.target.value)} width={width} />
      {help && <HelperMessage>{help}</HelperMessage>}
    </Stack>
  );
}

function DemoResult({ result }) {
  const created = result.issues.filter((i) => i.status === 'created').length;
  return (
    <Stack space="space.150">
      <SectionMessage appearance="success" title="Demo clinic is ready">
        <Text>
          {result.playbooks.filter((p) => p.status === 'created').length} playbook pages and {created} tickets were created. Items that
          already existed were left as they were.
        </Text>
      </SectionMessage>
      <Heading size="small">Playbooks in space {result.spaceKey}</Heading>
      <Stack space="space.075">
        {result.playbooks.map((p) => (
          <Inline key={p.title} space="space.100" alignBlock="center">
            <Lozenge appearance={p.status === 'created' ? 'success' : 'default'}>{p.status === 'created' ? 'Created' : 'Existing'}</Lozenge>
            <Link href={p.url} openNewTab>
              {p.title}
            </Link>
          </Inline>
        ))}
      </Stack>
      {result.skippedIssues ? (
        <SectionMessage appearance="information">
          <Text>{result.skippedIssues}</Text>
        </SectionMessage>
      ) : (
        <>
          <Heading size="small">Tickets in project {result.projectKey}</Heading>
          <Stack space="space.075">
            {result.issues.map((i) => (
              <Inline key={i.summary} space="space.100" alignBlock="center">
                <Lozenge appearance={i.status === 'created' ? 'success' : 'default'}>{i.status === 'created' ? 'Created' : 'Existing'}</Lozenge>
                {i.url ? (
                  <Link href={i.url} openNewTab>
                    {i.key}
                  </Link>
                ) : (
                  i.key && <Text>{i.key}</Text>
                )}
                <Text>{i.summary}</Text>
              </Inline>
            ))}
          </Stack>
        </>
      )}
    </Stack>
  );
}

function Admin() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState({ spaceKey: '', projectKey: '', threshold: '3', windowDays: '30', extraKeywords: '' });
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [demo, setDemo] = useState(null);
  const [demoError, setDemoError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await invoke('getSettings');
        if (res.ok) {
          const s = res.data;
          setForm({
            spaceKey: s.spaceKey,
            projectKey: s.projectKey,
            threshold: String(s.threshold),
            windowDays: String(s.windowDays),
            extraKeywords: (s.extraKeywords || []).join(', '),
          });
        } else {
          setLoadError(res.error);
        }
      } catch (err) {
        setLoadError('The settings could not be loaded. Reload the page and try again.');
      }
      setLoading(false);
    })();
  }, []);

  const set = (name) => (value) => {
    setSaveMessage(null);
    setForm((f) => ({ ...f, [name]: value }));
  };

  const save = async () => {
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await invoke('saveSettings', { ...form, threshold: Number(form.threshold), windowDays: Number(form.windowDays) });
      setSaveMessage(res.ok ? { appearance: 'success', text: 'Settings saved.' } : { appearance: 'error', text: res.error });
    } catch (err) {
      setSaveMessage({ appearance: 'error', text: 'The settings could not be saved. Try again.' });
    }
    setSaving(false);
    return null;
  };

  const loadDemo = async () => {
    setLoadingDemo(true);
    setDemo(null);
    setDemoError('');
    try {
      // Saves first so the demo uses exactly what is on screen.
      const saved = await invoke('saveSettings', { ...form, threshold: Number(form.threshold), windowDays: Number(form.windowDays) });
      if (!saved.ok) {
        setDemoError(saved.error);
      } else {
        const pages = await invoke('loadDemoPlaybooks');
        if (!pages.ok) {
          setDemoError(pages.error);
        } else {
          setDemo({ spaceKey: pages.data.spaceKey, playbooks: pages.data.playbooks, projectKey: '', issues: [], skippedIssues: null });
          const tickets = await invoke('loadDemoIssues');
          if (tickets.ok) {
            setDemo((d) => ({ ...d, projectKey: tickets.data.projectKey, issues: tickets.data.issues, skippedIssues: tickets.data.skipped }));
          } else {
            setDemoError(`The playbook pages are ready, but the tickets were not created. ${tickets.error}`);
          }
        }
      }
    } catch (err) {
      setDemoError('The demo clinic could not be loaded. The request may have timed out. Run it again: items already created are kept.');
    }
    setLoadingDemo(false);
  };

  if (loading) {
    return (
      <Inline space="space.100" alignBlock="center">
        <Spinner size="small" label="Loading settings" />
        <Text>Loading settings</Text>
      </Inline>
    );
  }

  return (
    <Stack space="space.300">
      <Text>
        Choose where your clinic playbooks live and when a repeated problem should prompt a playbook update. Patient information is
        never stored by this app.
      </Text>

      {loadError && (
        <SectionMessage appearance="error" title="Settings not loaded">
          <Text>{loadError}</Text>
        </SectionMessage>
      )}

      <Box xcss={cardStyle}>
        <Stack space="space.200">
          <Heading size="medium">Where things live</Heading>
          <Field
            id="spaceKey"
            label="Confluence space key"
            help="Pages in this space with the label clinic-playbook are used as playbooks."
            value={form.spaceKey}
            onChange={set('spaceKey')}
            width="medium"
          />
          <Field
            id="projectKey"
            label="Jira project key for demo tickets"
            help="Only used by Load demo clinic. Leave empty to create playbook pages only."
            value={form.projectKey}
            onChange={set('projectKey')}
            width="medium"
          />
          <Heading size="medium">When a problem keeps coming back</Heading>
          <Inline space="space.200" shouldWrap>
            <Field id="threshold" label="Tickets before a draft is offered" value={form.threshold} onChange={set('threshold')} width="small" />
            <Field id="windowDays" label="Window in days" value={form.windowDays} onChange={set('windowDays')} width="small" />
          </Inline>
          <Field
            id="extraKeywords"
            label="Extra patient safety keywords"
            help="Separate with commas. A ticket that mentions one of these is marked Patient safety."
            value={form.extraKeywords}
            onChange={set('extraKeywords')}
          />
          {saveMessage && (
            <SectionMessage appearance={saveMessage.appearance}>
              <Text>{saveMessage.text}</Text>
            </SectionMessage>
          )}
          <Inline>
            <Button appearance="primary" isLoading={saving} onClick={save}>
              Save settings
            </Button>
          </Inline>
        </Stack>
      </Box>

      <Box xcss={cardStyle}>
        <Stack space="space.200">
          <Heading size="medium">Demo clinic</Heading>
          <Text>
            Creates six playbook pages for the fictional Lumen Eye and Family Clinics group and about ten tickets across three branches, including
            four repeats of one problem and one ticket with invented patient details for the privacy check. Running it again does not create
            duplicates.
          </Text>
          {demoError && (
            <SectionMessage appearance="error" title="The demo clinic was not loaded">
              <Text>{demoError}</Text>
            </SectionMessage>
          )}
          <Inline>
            <Button isLoading={loadingDemo} onClick={loadDemo}>
              Load demo clinic
            </Button>
          </Inline>
          {demo && <DemoResult result={demo} />}
        </Stack>
      </Box>
    </Stack>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <Admin />
  </React.StrictMode>,
);
