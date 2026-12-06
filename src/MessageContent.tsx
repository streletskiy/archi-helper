import { isValidElement, memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import ReactMarkdown, { defaultUrlTransform, type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { t, useLanguage } from './i18n';
import { remarkFileLinks } from './fileLinks';
import { CopyTextButton } from './MessageBubble';

const remarkPlugins = [remarkGfm, remarkFileLinks];
const Markdown = memo(ReactMarkdown);
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const transformMessageUrl = (url: string) => /^(?:(?:project|session):\/|file:\/\/\/|[a-z]:[\\/])/i.test(url) ? url : defaultUrlTransform(url);

function useStreamingText(text: string, streaming: boolean) {
  const [shown, setShown] = useState('');
  const progress = useRef({ text: '', end: 0, frame: 0, lastTick: 0 });
  const preference = useRef<MediaQueryList | null>(null);

  useLayoutEffect(() => {
    if (!streaming) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reply = progress.current;
    preference.current = motion;
    const flush = () => {
      if (!motion.matches) return;
      cancelAnimationFrame(reply.frame);
      reply.frame = 0;
      reply.end = reply.text.length;
      setShown(reply.text);
    };
    motion.addEventListener('change', flush);
    return () => {
      motion.removeEventListener('change', flush);
      cancelAnimationFrame(reply.frame);
      reply.frame = 0;
      reply.text = '';
      reply.end = 0;
      preference.current = null;
    };
  }, [streaming]);

  useLayoutEffect(() => {
    if (!streaming) return;
    const reply = progress.current;
    if (!text.startsWith(reply.text)) reply.end = 0;
    reply.text = text;
    if (preference.current?.matches) {
      reply.end = text.length;
      setShown(text);
      return;
    }
    if (reply.frame || reply.end >= text.length) return;
    reply.lastTick = performance.now();
    const advance = (now: number) => {
      reply.frame = 0;
      const elapsed = Math.max(1, now - reply.lastTick);
      reply.lastTick = now;
      // Reveal ordinary fragments quickly and keep a long burst close to the latest text.
      const end = Math.min(reply.text.length, Math.max(reply.end + Math.max(1, Math.floor(elapsed / 6)), reply.text.length - 32));
      const last = graphemes.segment(reply.text).containing(end - 1);
      reply.end = last ? last.index + last.segment.length : end;
      setShown(reply.text.slice(0, reply.end));
      if (reply.end < reply.text.length) reply.frame = requestAnimationFrame(advance);
    };
    reply.frame = requestAnimationFrame(advance);
  }, [text, streaming]);

  if (!streaming) return text;
  return text.startsWith(shown) ? shown : '';
}

function ProjectImage({ projectId, sessionId, src, alt }: { projectId?: string; sessionId?: string; src?: string; alt?: string }) {
  const [url, setURL] = useState(''), [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    setURL('');setError('');
    if (projectId && sessionId && src) window.archi.call('image', { projectId, sessionId, relative: src })
      .then(value => { if (live) setURL(value); })
      .catch(error => { if (live) setError(error.message); });
    return () => { live = false; };
  }, [projectId, sessionId, src]);
  return url
    ? <img className="project-image" src={url} alt={alt || t('ui.processingResult')} />
    : <span className="muted">{error || t('ui.loadingImage')}</span>;
}

export const MessageContent = memo(function MessageContent({ text, projectId, sessionId, onLink, onCopyCode, streaming = false }: {
  text: string;
  projectId?: string;
  sessionId?: string;
  onLink: (href?: string) => void;
  onCopyCode?: (text: string) => Promise<boolean>;
  streaming?: boolean;
}) {
  const language = useLanguage();
  const visibleText = useStreamingText(text, streaming);
  // Markdown uses these functions as component types. Keep them stable so
  // composer edits and streaming updates do not remount loaded images or links.
  const components = useMemo<Components>(() => ({
    img: ({ src, alt }) => <ProjectImage key={`${projectId}:${sessionId}:${src}`} projectId={projectId} sessionId={sessionId} src={typeof src === 'string' ? src : undefined} alt={alt} />,
    a: ({ href, children }) => <button className="inline-link" title={href && !/^https:/i.test(href) ? t('ui.revealFile', { path: href }) : href} onClick={() => onLink(href)}>{children}</button>,
    table: ({ children }) => <div className="message-table" role="region" aria-label={t('ui.responseTable')} tabIndex={0}><table>{children}</table></div>,
    pre: ({ children }) => {
      const code=isValidElement<{className?:string;children?:ReactNode}>(children)?children.props:undefined;
      const source=typeof code?.children==='string'?code.children.replace(/\n$/,''):'';
      const language=code?.className?.split(/\s+/).find(name=>name.startsWith('language-'))?.slice(9);
      return <div className="message-code">
        <div className="message-code-header"><span>{language||t('ui.codeBlock')}</span>
          {onCopyCode&&source&&<CopyTextButton text={source} label={t('ui.copyCode')} onCopy={onCopyCode}/>}
        </div>
        <pre tabIndex={0} aria-label={t('ui.codeBlock')}>{children}</pre>
      </div>;
    },
  }), [projectId, sessionId, onLink, onCopyCode, language]);
  return <Markdown remarkPlugins={remarkPlugins} components={components} urlTransform={transformMessageUrl}>{visibleText}</Markdown>;
});
