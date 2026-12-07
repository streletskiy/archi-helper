import {useEffect,useLayoutEffect,useRef,useState,type ReactNode} from 'react';
import {Check,CircleAlert,Copy} from 'lucide-react';
import {t,useLanguage} from './i18n';
import './chat.css';

export function CopyTextButton({text,label,onCopy}:{text:string;label:string;onCopy:(text:string)=>Promise<boolean>}){
  const [copied,setCopied]=useState(false),reset=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  useEffect(()=>()=>clearTimeout(reset.current),[]);
  const copy=async()=>{if(await onCopy(text)){setCopied(true);clearTimeout(reset.current);reset.current=setTimeout(()=>setCopied(false),2000);}};
  return <>
    <button type="button" className={`message-copy ${copied?'is-copied':''}`} title={label} aria-label={label} disabled={!text} onClick={copy}>
      {copied?<Check size={14}/>:<Copy size={14}/>}
      <span>{t(copied?'ui.copied':'ui.copy')}</span>
    </button>
    <span className="copy-status" role="status">{copied?t('ui.copied'):''}</span>
  </>;
}

export function MessageBubble({role,text,at,streaming=false,onCopy,children}:{role:string;text:string;at?:number;streaming?:boolean;onCopy:(text:string)=>Promise<boolean>;children:ReactNode}){
  const language=useLanguage();
  const bubble=useRef<HTMLDivElement>(null),wasStreaming=useRef(false);
  const assistant=role==='assistant',user=role==='user',notice=!assistant&&!user;
  useLayoutEffect(()=>{
    const finishing=wasStreaming.current&&!streaming;
    wasStreaming.current=streaming;
    if(!finishing||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const animation=bubble.current?.animate([{opacity:.76},{opacity:1}],{duration:160,easing:'ease-out'});
    return()=>animation?.cancel();
  },[streaming]);
  return <article className={`message chat-message ${role}${streaming?' is-streaming':''}`} aria-label={assistant?'Archi Helper':t(user?'ui.you':'ui.pleaseNote')}>
    {assistant&&<img className="message-helmet" src="./helmet.png" alt="" width="48" height="48"/>}
    <div className="message-body">
      {assistant&&<div className="message-label">Archi Helper{streaming&&<span className="message-stream-status" role="status"><i aria-hidden="true"/>{t('ui.generatingReply')}</span>}</div>}
      {notice&&<div className="message-label message-notice-label"><CircleAlert size={15} aria-hidden="true"/>{t('ui.pleaseNote')}</div>}
      <div className="message-bubble prose" ref={bubble}>{children}</div>
      {(assistant||user)&&<footer className="message-footer" aria-hidden={streaming||undefined}>
        {at&&Number.isFinite(at)&&<time dateTime={new Date(at).toISOString()}>{new Intl.DateTimeFormat(language,{hour:'2-digit',minute:'2-digit'}).format(at)}</time>}
        {!streaming&&<CopyTextButton text={text} label={t(user?'ui.copyYourMessage':'ui.copyAssistantMessage')} onCopy={onCopy}/>}
      </footer>}
    </div>
  </article>;
}
