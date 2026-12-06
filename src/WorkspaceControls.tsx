import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown, Ellipsis, Folder, FolderPlus, Search, X } from 'lucide-react';
import { t, useLanguage } from './i18n';

export type Project = { id: string; name: string; path: string; archivedAt?: number };
export type WorkspaceAction = { label: string; icon: ReactNode; onClick: () => void; danger?: boolean };

export function ActionMenu({ label, actions, disabled }: { label: string; actions: WorkspaceAction[]; disabled?: boolean }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const close = (restoreFocus = false) => {
    ref.current?.removeAttribute('open');
    if (panel.current?.matches(':popover-open')) panel.current.hidePopover();
    if (restoreFocus) trigger.current?.focus();
  };
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (ref.current?.open && !ref.current.contains(event.target as Node)) close();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || !ref.current?.open) return;
      event.preventDefault();
      event.stopPropagation();
      close(true);
    };
    const dismissOnScroll = (event: Event) => {
      if (ref.current?.open && (!(event.target instanceof Node) || !panel.current?.contains(event.target))) {
        close(!!panel.current?.contains(document.activeElement));
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    window.addEventListener('resize', dismissOnScroll);
    window.addEventListener('scroll', dismissOnScroll, true);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
      window.removeEventListener('resize', dismissOnScroll);
      window.removeEventListener('scroll', dismissOnScroll, true);
    };
  }, []);
  useEffect(() => { if (disabled) close(); }, [disabled]);
  return <details className="action-menu" ref={ref} onToggle={() => {
    const popup = panel.current, anchor = trigger.current;
    if (!popup || !anchor) return;
    if (!ref.current?.open) {
      if (popup.matches(':popover-open')) popup.hidePopover();
      return;
    }
    if (!popup.matches(':popover-open')) popup.showPopover();
    const box = anchor.getBoundingClientRect();
    const below = box.bottom + 5;
    const top = below + popup.offsetHeight <= window.innerHeight - 12 ? below : box.top - popup.offsetHeight - 5;
    popup.style.left = `${Math.max(12, Math.min(window.innerWidth - popup.offsetWidth - 12, box.right - popup.offsetWidth))}px`;
    popup.style.top = `${Math.max(12, top)}px`;
  }}>
    <summary ref={trigger} aria-label={label} title={label} aria-disabled={disabled} tabIndex={disabled ? -1 : 0} onClick={event => { if (disabled) event.preventDefault(); }}><Ellipsis size={17}/></summary>
    <div ref={panel} popover="manual" className="action-menu-items">{actions.map(action => <button key={action.label} disabled={disabled} className={action.danger ? 'danger-text' : ''} onClick={() => { close(true); action.onClick(); }}>{action.icon}{action.label}</button>)}</div>
  </details>;
}

export function ProjectPicker({ projects, project, disabled, onSelect, onCreate }: {
  projects: Project[]; project: Project | null; disabled?: boolean;
  onSelect: (project: Project | null) => void; onCreate: () => void;
}) {
  useLanguage();
  const [open, setOpen] = useState(false), [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null), trigger = useRef<HTMLButtonElement>(null);
  const close = () => { setOpen(false); trigger.current?.focus(); };
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!ref.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  const filtered = projects.filter(p => !p.archivedAt && `${p.name} ${p.path}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="project-context" ref={ref} onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); close(); } }}>
    <button ref={trigger} className="project-context-trigger" aria-haspopup="dialog" aria-expanded={open} disabled={disabled} onClick={() => { setQuery(''); setOpen(value => !value); }} title={project?.path}><Folder size={16}/><span>{project?.name || t('ui.withoutProject')}</span><ChevronDown size={13}/></button>
    {open && <div className="project-picker" role="dialog" aria-label={t('ui.chooseProject')}>
      <label className="project-search project-picker-search"><Search size={16} aria-hidden="true"/><input autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder={t('ui.searchProjects')} aria-label={t('ui.searchProjects')}/></label>
      <div className="project-picker-list">{filtered.map(p => <button key={p.id} title={p.path} aria-current={project?.id === p.id || undefined} onClick={() => { close(); onSelect(p); }}><Folder size={18}/><span>{p.name}</span>{project?.id === p.id && <Check size={16}/>}</button>)}{!filtered.length && <p className="workspace-empty" role="status">{t(query.trim()?'ui.noProjectsFound':'ui.noActiveProjects')}</p>}</div>
      <div className="project-picker-actions">
        <button className="picker-unassigned" aria-current={!project || undefined} onClick={() => { close(); onSelect(null); }}><X size={17}/><span>{t('ui.workWithoutProject')}</span>{!project && <Check size={16}/>}</button>
        <button className="picker-new" onClick={() => { close(); onCreate(); }}><FolderPlus size={17}/>{t('ui.newProject')}</button>
      </div>
    </div>}
  </div>;
}
