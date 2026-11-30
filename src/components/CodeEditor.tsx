import CodeMirror from '@uiw/react-codemirror';
import { cpp as cppLang } from '@codemirror/lang-cpp';
import { python as pythonLang } from '@codemirror/lang-python';
import { EditorView, keymap } from '@codemirror/view';
import { useEffect, useMemo, useRef } from 'react';
import { useTheme } from '@/lib/theme';

const baseTheme = EditorView.theme({
  '&': { backgroundColor: 'var(--qv-code-bg)' },
  '.cm-gutters': { backgroundColor: 'var(--qv-code-bg)', borderRight: '1px solid var(--qv-line)', color: 'var(--qv-faint)' },
  '.cm-activeLine': { backgroundColor: 'color-mix(in oklab, var(--qv-brand) 7%, transparent)' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--qv-ink)' },
  '.cm-content': { padding: '10px 0' },
});

export function CodeEditor({
  value,
  onChange,
  onRun,
  readOnly,
  language = 'python',
  minHeight = '160px',
  maxHeight = '460px',
}: {
  value: string;
  onChange?: (v: string) => void;
  onRun?: () => void;
  readOnly?: boolean;
  language?: 'python' | 'cpp';
  minHeight?: string;
  maxHeight?: string;
}) {
  const theme = useTheme();
  // Keep the latest run handler in a ref so the editor's extensions stay stable while typing.
  const runRef = useRef(onRun);
  useEffect(() => {
    runRef.current = onRun;
  }, [onRun]);
  const extensions = useMemo(
    () => [
      language === 'cpp' ? cppLang() : pythonLang(),
      baseTheme,
      EditorView.lineWrapping,
      keymap.of([
        {
          key: 'Mod-Enter',
          run: () => {
            runRef.current?.();
            return true;
          },
        },
      ]),
    ],
    [language],
  );
  return (
    <div className="overflow-hidden rounded-2xl border border-line">
      <CodeMirror
        value={value}
        onChange={onChange}
        extensions={extensions}
        theme={theme === 'dark' ? 'dark' : 'light'}
        readOnly={readOnly}
        editable={!readOnly}
        minHeight={minHeight}
        maxHeight={maxHeight}
        basicSetup={{ foldGutter: false, highlightActiveLineGutter: true, autocompletion: true, tabSize: 4 }}
      />
    </div>
  );
}
