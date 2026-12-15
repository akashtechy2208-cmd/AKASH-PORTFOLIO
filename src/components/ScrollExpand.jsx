import { useCallback, useEffect, useRef } from 'react';
import './ScrollExpand.css';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const smoothstep = (edge0, edge1, value) => {
  const t = clamp((value - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
};

function ScrollExpand({
  src,
  alt = '',
  title = '',
  scrollHint = '',
  startWidth = 42,
  startHeight = 58,
  startRadius = 24,
  endRadius = 0,
  mediaZoom = 1.2,
  scrollDistance = 1.2,
  holdDistance = 0.3,
  smoothing = 0.1,
  overlayScrim = 0.58,
  children,
  className = '',
}) {
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const mediaRef = useRef(null);
  const titleRef = useRef(null);
  const overlayRef = useRef(null);
  const scrimRef = useRef(null);
  const hintRef = useRef(null);
  const propsRef = useRef({});

  propsRef.current = {
    startWidth,
    startHeight,
    startRadius,
    endRadius,
    mediaZoom,
    scrollDistance,
    holdDistance,
    smoothing,
    overlayScrim,
  };

  const applyProgress = useCallback((progress) => {
    const frame = frameRef.current;
    const media = mediaRef.current;
    if (!frame || !media) return;

    const config = propsRef.current;
    const eased = smoothstep(0, 1, progress);
    const width = config.startWidth + (100 - config.startWidth) * eased;
    const height = config.startHeight + (100 - config.startHeight) * eased;
    const insetX = Math.max(0, (100 - width) / 2);
    const insetY = Math.max(0, (100 - height) / 2);
    const radius = config.startRadius + (config.endRadius - config.startRadius) * eased;

    frame.style.clipPath = `inset(${insetY}% ${insetX}% ${insetY}% ${insetX}% round ${radius}px)`;
    media.style.transform = `scale(${config.mediaZoom + (1 - config.mediaZoom) * eased})`;
    if (scrimRef.current) scrimRef.current.style.opacity = `${config.overlayScrim * eased}`;

    if (titleRef.current) {
      const faded = smoothstep(0.4, 0.88, progress);
      titleRef.current.style.opacity = `${1 - faded}`;
      titleRef.current.style.transform = `translate3d(0, ${-28 * faded}px, 0) scale(${1 + 0.06 * faded})`;
    }

    if (hintRef.current) {
      const faded = smoothstep(0, 0.12, progress);
      hintRef.current.style.opacity = `${1 - faded}`;
      hintRef.current.style.transform = `translate3d(0, ${8 * faded}px, 0)`;
    }

    if (overlayRef.current) {
      const revealed = smoothstep(0.68, 1, progress);
      overlayRef.current.style.opacity = `${revealed}`;
      overlayRef.current.style.transform = `translate3d(0, ${18 * (1 - revealed)}px, 0)`;
    }
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!root || !track || !stage) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frameId = 0;
    let current = 0;
    let target = 0;
    let stageHeight = 0;
    let running = false;

    const measure = () => {
      stageHeight = window.innerHeight;
      if (stageHeight <= 0) return;
      stage.style.height = `${stageHeight}px`;
      track.style.height = `${stageHeight * (1 + Math.max(0, propsRef.current.scrollDistance) + Math.max(0, propsRef.current.holdDistance))}px`;
      stage.style.setProperty('--se-title-size', `${clamp((root.clientWidth || stageHeight) * 0.075, 20, 84)}px`);
    };

    const readProgress = () => {
      const span = stageHeight * Math.max(0.01, propsRef.current.scrollDistance);
      return clamp(-track.getBoundingClientRect().top / span, 0, 1);
    };

    const tick = () => {
      const config = propsRef.current;
      const smoothingFactor = config.smoothing <= 0 ? 1 : 1 - Math.exp(-1 / (60 * config.smoothing));
      current += (target - current) * smoothingFactor;
      if (Math.abs(target - current) < 0.0004) {
        current = target;
        running = false;
      }
      applyProgress(current);
      frameId = running ? requestAnimationFrame(tick) : 0;
    };

    const kick = () => {
      if (running) return;
      running = true;
      if (!frameId) frameId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = readProgress();
      if (propsRef.current.smoothing <= 0 || reduceMotion) {
        current = target;
        applyProgress(current);
      } else {
        kick();
      }
    };

    const onResize = () => {
      measure();
      target = readProgress();
      current = target;
      applyProgress(current);
    };

    measure();
    target = readProgress();
    current = target;
    applyProgress(current);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(root);

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      resizeObserver.disconnect();
    };
  }, [applyProgress]);

  return (
    <div ref={rootRef} className={`scroll-expand ${className}`.trim()}>
      <div ref={trackRef} className="scroll-expand__track">
        <div ref={stageRef} className="scroll-expand__stage">
          <div ref={frameRef} className="scroll-expand__frame">
            <img ref={mediaRef} className="scroll-expand__media" src={src} alt={alt} draggable={false} />
            <div ref={scrimRef} className="scroll-expand__scrim" />
            {children ? <div ref={overlayRef} className="scroll-expand__overlay">{children}</div> : null}
          </div>
          {title ? <div ref={titleRef} className="scroll-expand__title">{title}</div> : null}
          {scrollHint ? <div ref={hintRef} className="scroll-expand__hint">{scrollHint}</div> : null}
        </div>
      </div>
    </div>
  );
}

export default ScrollExpand;
