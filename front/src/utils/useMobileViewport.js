import { useEffect } from 'react';

export function useMobileViewport(shellRef) {
  useEffect(() => {
    const shell = shellRef.current;
    const viewport = window.visualViewport;
    if (!shell || !viewport) return undefined;
    let viewportWidth = viewport.width;
    let fullHeight = viewport.height;

    const update = () => {
      if (Math.abs(viewport.width - viewportWidth) > 32) {
        viewportWidth = viewport.width;
        fullHeight = viewport.height;
      }
      fullHeight = Math.max(fullHeight, viewport.height);
      shell.toggleAttribute('data-keyboard-open', viewport.scale === 1 && fullHeight - viewport.height > 140);
      shell.style.setProperty('--visible-height', `${viewport.height}px`);
      shell.style.setProperty('--visible-top', `${viewport.offsetTop}px`);
    };
    const onResize = () => {
      update();
      const field = document.activeElement;
      if (!field?.matches('textarea, input[type="text"]') || !shell.contains(field)) return;
      const visibleBottom = viewport.offsetTop + viewport.height;
      if (field.getBoundingClientRect().bottom > visibleBottom - 12) {
        field.scrollIntoView({ block: 'center', inline: 'nearest' });
      }
    };
    update();
    viewport.addEventListener('resize', onResize);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', onResize);
      viewport.removeEventListener('scroll', update);
    };
  }, [shellRef]);
}
