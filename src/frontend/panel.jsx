import React, { useCallback, useEffect, useState } from 'react';
import ForgeReconciler, {
  Box,
  Button,
  Checkbox,
  Heading,
  Inline,
  Link,
  Lozenge,
  ProgressBar,
  SectionMessage,
  Spinner,
  Stack,
  Strong,
  Text,
  useProductContext,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const cardStyle = {
  borderColor: 'color.border',
  borderStyle: 'solid',
  borderWidth: 'border.width',
  borderRadius: 'border.radius',
  padding: 'space.200',
};

const shortDate = (iso) => (iso ? iso.slice(0, 10) : '');

function ErrorState({ message, onRetry }) {
  return (
    <SectionMessage appearance="error" title="Clinic Playbook could not load this ticket">
      <Stack space="space.100">
        <Text>{message}</Text>
        <Inline>
          <Button onClick={onRetry}>Try again</Button>
        </Inline>
      </Stack>
    </SectionMessage>
  );
}

function PrivacyNotice({ privacy }) {
  if (!privacy.findings.length) return null;
  return (
    <SectionMessage appearance="warning" title="This ticket appears to contain patient identifiers">
      <Stack space="space.075">
        {privacy.details.map((line) => (
          <Text key={line}>{line}</Text>
        ))}
        <Text>{privacy.fixHint}</Text>
      </Stack>
    </SectionMessage>
  );
}

function Recurrence({ recurrence, siteUrl, drafting, draft, draftError, onDraft }) {
  if (!recurrence) return null;
  const list = recurrence.issues.slice(0, 6);
  if (!recurrence.isRecurring) {
    return (
      <Text>
        {recurrence.count} {recurrence.count === 1 ? 'ticket' : 'tickets'} with this playbook in the last {recurrence.windowDays} days. The
        update draft appears at {recurrence.threshold}.
      </Text>
    );
  }
  return (
    <Box xcss={cardStyle}>
      <Stack space="space.150">
        <Heading size="small">{recurrence.headline}</Heading>
        <Stack space="space.050">
          {list.map((i) => (
            <Inline key={i.key} space="space.100" alignBlock="center">
              <Link href={`${siteUrl}/browse/${i.key}`} openNewTab>
                {i.key}
              </Link>
              <Text>{[i.branch, shortDate(i.created)].filter(Boolean).join(', ')}</Text>
            </Inline>
          ))}
          {recurrence.issues.length > list.length && <Text>and {recurrence.issues.length - list.length} more</Text>}
        </Stack>
        {draft && (
          <SectionMessage appearance="success" title={draft.reused ? 'A draft already exists' : 'Draft created'}>
            <Text>
              <Link href={draft.url} openNewTab>
                {draft.title}
              </Link>{' '}
              is ready for the clinic lead to review. The live playbook has not changed.
            </Text>
          </SectionMessage>
        )}
        {draftError && (
          <SectionMessage appearance="error" title="The draft was not created">
            <Text>{draftError}</Text>
          </SectionMessage>
        )}
        {!draft && (
          <Inline>
            <Button appearance="primary" isLoading={drafting} onClick={onDraft}>
              Draft playbook update
            </Button>
          </Inline>
        )}
      </Stack>
    </Box>
  );
}

function Checklist({ checklist, busy, posting, posted, postError, onToggle, onPost }) {
  const { items, done, total, percent } = checklist;
  return (
    <Stack space="space.150">
      <Heading size="small">Checklist</Heading>
      <Stack space="space.050">
        <ProgressBar value={total ? done / total : 0} appearance={done === total && total > 0 ? 'success' : 'default'} ariaLabel={`${done} of ${total} steps done`} />
        <Text>
          {done} of {total} steps done ({percent}%)
        </Text>
      </Stack>
      <Stack space="space.0">
        {items.map((item, i) => (
          <Checkbox
            key={`${i}-${item.text}`}
            label={`${i + 1}. ${item.text}`}
            isChecked={item.done}
            isDisabled={busy}
            onChange={(e) => onToggle(i, e.target.checked)}
          />
        ))}
      </Stack>
      {posted && (
        <SectionMessage appearance="success">
          <Text>The checklist was added to this ticket as a comment.</Text>
        </SectionMessage>
      )}
      {postError && (
        <SectionMessage appearance="error" title="The comment was not posted">
          <Text>{postError}</Text>
        </SectionMessage>
      )}
      <Inline>
        <Button isLoading={posting} onClick={onPost}>
          Post checklist to ticket
        </Button>
      </Inline>
    </Stack>
  );
}

function Panel({ issueKey }) {
  const [state, setState] = useState({ status: 'loading' });
  const [busy, setBusy] = useState(false);
  const [drafting, setDrafting] = useState(false);
  const [draft, setDraft] = useState(null);
  const [draftError, setDraftError] = useState('');
  const [posting, setPosting] = useState(false);
  const [posted, setPosted] = useState(false);
  const [postError, setPostError] = useState('');
  const [toggleError, setToggleError] = useState('');

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      const res = await invoke('analyzeIssue', { issueKey });
      setState(res.ok ? { status: 'ready', data: res.data } : { status: 'error', message: res.error });
    } catch (err) {
      setState({ status: 'error', message: 'The panel could not reach the app. Reload the page and try again.' });
    }
  }, [issueKey]);

  useEffect(() => {
    load();
  }, [load]);

  const onToggle = async (index, checked) => {
    setBusy(true);
    setToggleError('');
    setPosted(false);
    try {
      const res = await invoke('toggleStep', { issueKey, index, done: checked });
      if (res.ok) setState((s) => ({ ...s, data: { ...s.data, checklist: res.data } }));
      else setToggleError(res.error);
    } catch (err) {
      setToggleError('The step could not be saved. Try again.');
    }
    setBusy(false);
  };

  const onPost = async () => {
    setPosting(true);
    setPostError('');
    setPosted(false);
    try {
      const res = await invoke('postChecklist', { issueKey });
      if (res.ok) setPosted(true);
      else setPostError(res.error);
    } catch (err) {
      setPostError('The comment could not be posted. Try again.');
    }
    setPosting(false);
  };

  const onDraft = async () => {
    setDrafting(true);
    setDraftError('');
    try {
      const res = await invoke('draftUpdate', { issueKey });
      if (res.ok) setDraft(res.data);
      else setDraftError(res.error);
    } catch (err) {
      setDraftError('The draft could not be created. Try again.');
    }
    setDrafting(false);
  };

  if (state.status === 'loading') {
    return (
      <Inline space="space.100" alignBlock="center">
        <Spinner size="small" label="Loading playbook" />
        <Text>Finding the playbook for this ticket</Text>
      </Inline>
    );
  }
  if (state.status === 'error') return <ErrorState message={state.message} onRetry={load} />;

  const a = state.data;
  return (
    <Stack space="space.200">
      <PrivacyNotice privacy={a.privacy} />
      {a.warnings.map((w) => (
        <SectionMessage key={w} appearance="information">
          <Text>{w}</Text>
        </SectionMessage>
      ))}

      {a.match ? (
        <Stack space="space.100">
          <Inline space="space.100" alignBlock="center" shouldWrap>
            <Lozenge appearance={a.safety.appearance} isBold>
              {a.safety.label}
            </Lozenge>
            {a.issue.branch && <Lozenge>{a.issue.branch}</Lozenge>}
          </Inline>
          <Heading size="medium">{a.match.title}</Heading>
          <Inline>
            <Link href={a.match.url} openNewTab>
              Open the playbook in Confluence
            </Link>
          </Inline>
          <Text>
            <Strong>Why this matched: </Strong>
            {a.match.why.length ? a.match.why.join(', ') : 'general wording'} (score {a.match.score} of 100)
          </Text>
          {a.safety.reasons.length > 0 && <Text>{a.safety.reasons.join('. ')}.</Text>}
          {a.alternatives.length > 0 && (
            <Text>
              <Strong>Other playbooks: </Strong>
              {a.alternatives.map((alt, i) => (
                <React.Fragment key={alt.id}>
                  {i > 0 && ', '}
                  <Link href={alt.url} openNewTab>
                    {alt.title}
                  </Link>
                </React.Fragment>
              ))}
            </Text>
          )}
        </Stack>
      ) : (
        <SectionMessage appearance="information" title="No playbook matches this ticket">
          <Text>
            {a.playbookCount === 0
              ? `No pages labelled clinic-playbook were found in the space ${a.settings.spaceKey}. Add playbooks, or load the demo clinic from Clinic Playbook settings.`
              : `${a.playbookCount} playbooks were checked. Add the words people use for this problem to the Triggers section of the closest playbook.`}
          </Text>
        </SectionMessage>
      )}

      {a.match && <Recurrence recurrence={a.recurrence} siteUrl={a.siteUrl} drafting={drafting} draft={draft} draftError={draftError} onDraft={onDraft} />}

      {toggleError && (
        <SectionMessage appearance="error" title="The step was not saved">
          <Text>{toggleError}</Text>
        </SectionMessage>
      )}
      {a.checklist && a.checklist.total > 0 && (
        <Checklist checklist={a.checklist} busy={busy} posting={posting} posted={posted} postError={postError} onToggle={onToggle} onPost={onPost} />
      )}
      {a.match && a.checklist && a.checklist.total === 0 && (
        <SectionMessage appearance="information">
          <Text>The playbook has no numbered steps. Add an ordered list under a Steps heading to get a checklist.</Text>
        </SectionMessage>
      )}
    </Stack>
  );
}

function App() {
  const context = useProductContext();
  const issueKey = context?.extension?.issue?.key;
  if (!issueKey) {
    return (
      <Inline space="space.100" alignBlock="center">
        <Spinner size="small" label="Loading" />
        <Text>Loading</Text>
      </Inline>
    );
  }
  return <Panel issueKey={issueKey} />;
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
