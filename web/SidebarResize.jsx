// SPDX-License-Identifier: AGPL-3.0-only
import {useEffect,useRef,useState} from 'react';
import {profileStorage} from './profileStorage.mjs';

const MINIMUM = 164;
const MAXIMUM = 420;
const key = 'tt-sidebar-width';
function storedWidth() {
  try {
    const value = Number(profileStorage.getItem(key));
    return Number.isFinite(value) && value >= MINIMUM && value <= MAXIMUM ? value : null;
  } catch { return null; }
}

export default function SidebarResize({t}) {
  const [preferred, setPreferred] = useState(storedWidth);
  const [viewport, setViewport] = useState(() => window.innerWidth);
  const drag = useRef(null);
  const maximum = Math.max(MINIMUM, Math.min(MAXIMUM, viewport - 500));
  const width = Math.min(maximum, preferred ?? (viewport <= 1000 ? 180 : 202));
  useEffect(() => {
    const resize = () => setViewport(window.innerWidth);
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  useEffect(() => {
    const style = document.documentElement.style;
    if (viewport > 700) style.setProperty('--mac-side-width', width+'px');
    else style.removeProperty('--mac-side-width');
    return () => style.removeProperty('--mac-side-width');
  }, [width, viewport]);
  function setWidth(value, save) {
    const next = Math.max(MINIMUM, Math.min(maximum, Math.round(value)));
    setPreferred(next);
    if (save) try { profileStorage.setItem(key, String(next)); } catch {}
  }
  function finish(event, save) {
    if (!drag.current || event.pointerId !== drag.current.pointer) return;
    if (save) setWidth(drag.current.width + event.clientX - drag.current.x, true);
    else setPreferred(drag.current.original);
    drag.current = null;
  }
  return <div className="sidebar-resizer" role="separator" aria-orientation="vertical"
    aria-label={t('Resize sidebar')} title={t('Resize sidebar')} aria-controls="workspace-sidebar"
    aria-valuemin={MINIMUM} aria-valuemax={maximum} aria-valuenow={width} tabIndex={0}
    onPointerDown={event => {
      if (event.button !== 0 || drag.current) return;
      drag.current = {pointer:event.pointerId, x:event.clientX, width, original:preferred};
      event.currentTarget.setPointerCapture(event.pointerId);
      event.preventDefault();
    }}
    onPointerMove={event => { if (drag.current?.pointer === event.pointerId) setWidth(drag.current.width + event.clientX - drag.current.x, false); }}
    onPointerUp={event => finish(event,true)} onLostPointerCapture={event => finish(event,false)}
    onPointerCancel={event => finish(event,false)}
    onKeyDown={event => {
      const target = {ArrowLeft:width-8, ArrowRight:width+8, Home:MINIMUM, End:maximum}[event.key];
      if (target !== undefined) {event.preventDefault(); setWidth(target,true);}
    }}/>;
}
